import { NextResponse } from "next/server"
import { Prisma } from "@prisma/client"
import prisma from "../../lib/prisma"
import { lerSessao } from "../../lib/auth"
import { categoriaPermiteAgendamento } from "../../lib/agendamento"
import { limitarRequisicao } from "../../lib/rate-limit"

const duracaoPadraoMinutos = 60

function erroSessao() {
  return NextResponse.json({ error: "Faça login para continuar." }, { status: 401 })
}

export async function GET(req: Request) {
  try {
    const sessao = await lerSessao()
    if (!sessao) return erroSessao()

    const usuario = await prisma.usuario.findUnique({
      where: { id_usuario: sessao.id_usuario },
      select: { tipo: true },
    })
    if (!usuario) return erroSessao()

    const { searchParams } = new URL(req.url)
    const papel = searchParams.get("papel")
    const idNegocio = searchParams.get("id_negocio")

    if (papel !== "cliente" && papel !== "empreendedor") {
      return NextResponse.json({ error: "Papel de consulta inválido." }, { status: 400 })
    }

    if (papel === "cliente" && usuario.tipo !== "cliente") {
      return NextResponse.json({ error: "Apenas clientes podem consultar seus agendamentos." }, { status: 403 })
    }

    if (papel === "empreendedor" && usuario.tipo !== "empreendedor") {
      return NextResponse.json({ error: "Apenas empreendedores podem consultar a agenda." }, { status: 403 })
    }

    if (papel === "empreendedor" && idNegocio) {
      const negocio = await prisma.negocio.findFirst({
        where: { id_negocio: idNegocio, id_usuario: sessao.id_usuario },
        select: { id_negocio: true },
      })
      if (!negocio) {
        return NextResponse.json({ error: "Negócio não encontrado." }, { status: 404 })
      }
    }

    const where = papel === "cliente"
      ? { id_cliente: sessao.id_usuario, ...(idNegocio ? { id_negocio: idNegocio } : {}) }
      : { negocio: { id_usuario: sessao.id_usuario }, ...(idNegocio ? { id_negocio: idNegocio } : {}) }

    const agendamentos = await prisma.agendamento.findMany({
      where,
      include: {
        negocio: { select: { id_negocio: true, nome: true } },
        cliente: { select: { id_usuario: true, nome: true, telefone: true } },
      },
      orderBy: { data_hora: "asc" },
    })

    return NextResponse.json({ agendamentos })
  } catch (error) {
    console.log("ERRO LISTAR AGENDAMENTOS:", error)
    return NextResponse.json({ error: "Erro ao buscar agendamentos." }, { status: 500 })
  }
}

export async function POST(req: Request) {
  const bloqueio = limitarRequisicao(req, "agendamento", 30, 60 * 60 * 1000)
  if (bloqueio) return bloqueio

  try {
    const sessao = await lerSessao()
    if (!sessao) return erroSessao()

    const usuario = await prisma.usuario.findUnique({
      where: { id_usuario: sessao.id_usuario },
      select: { tipo: true },
    })
    if (!usuario) return erroSessao()
    if (usuario.tipo !== "cliente") {
      return NextResponse.json({ error: "Apenas clientes podem solicitar agendamentos." }, { status: 403 })
    }

    const body = await req.json()
    const idNegocio = String(body.id_negocio || "").trim()
    const servico = String(body.servico || "").trim()
    const observacoes = String(body.observacoes || "").trim()
    const dataHora = new Date(body.data_hora)

    if (!idNegocio || servico.length < 3 || servico.length > 120) {
      return NextResponse.json({ error: "Informe o negócio e um serviço válido." }, { status: 400 })
    }

    if (observacoes.length > 1000) {
      return NextResponse.json({ error: "As observações devem ter no máximo 1000 caracteres." }, { status: 400 })
    }

    if (Number.isNaN(dataHora.getTime())) {
      return NextResponse.json({ error: "Data e horário inválidos." }, { status: 400 })
    }

    const agora = new Date()
    const limiteFuturo = new Date(agora.getTime() + 90 * 24 * 60 * 60 * 1000)
    if (dataHora.getTime() < agora.getTime() + 30 * 60 * 1000 || dataHora > limiteFuturo) {
      return NextResponse.json({ error: "Escolha um horário entre 30 minutos e 90 dias a partir de agora." }, { status: 400 })
    }

    const negocio = await prisma.negocio.findUnique({
      where: { id_negocio: idNegocio },
      include: {
        categoria: { select: { nome: true } },
        disponibilidades: true,
        produtos: {
          where: {
            nome: { equals: servico, mode: "insensitive" },
            OR: [
              { status: null },
              { status: { notIn: ["indisponivel", "pausado", "inativo", "oculto"] } }
            ]
          },
          select: { nome: true },
          take: 1,
        },
      },
    })

    if (!negocio || ["inativo", "pausado", "oculto"].includes(negocio.status || "")) {
      return NextResponse.json({ error: "Negócio não encontrado." }, { status: 404 })
    }

    if (!negocio.agendamento_ativo || !categoriaPermiteAgendamento(negocio.categoria?.nome)) {
      return NextResponse.json({ error: "Este negócio não está recebendo agendamentos." }, { status: 400 })
    }

    if (!negocio.produtos.length) {
      return NextResponse.json({ error: "Escolha um dos serviços disponíveis neste negócio." }, { status: 400 })
    }

    const servicoSelecionado = negocio.produtos[0].nome

    if (negocio.id_usuario === sessao.id_usuario) {
      return NextResponse.json({ error: "Você não pode agendar seu próprio negócio." }, { status: 403 })
    }

    if (negocio.disponibilidades.length) {
      const dias = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"]
      const diaSemana = dias.findIndex((dia) => new Intl.DateTimeFormat("pt-BR", {
        weekday: "short",
        timeZone: "America/Sao_Paulo"
      }).format(dataHora).toLowerCase().startsWith(dia))
      const partes = new Intl.DateTimeFormat("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "America/Sao_Paulo"
      }).formatToParts(dataHora)
      const hora = Number(partes.find((parte) => parte.type === "hour")?.value || 0)
      const minuto = Number(partes.find((parte) => parte.type === "minute")?.value || 0)
      const minutoAtual = hora * 60 + minuto
      const dentroDoHorario = negocio.disponibilidades.some((item) => {
        const [inicioHora, inicioMinuto] = item.hora_inicio.split(":").map(Number)
        const [fimHora, fimMinuto] = item.hora_fim.split(":").map(Number)
        return item.dia_semana === diaSemana &&
          minutoAtual >= inicioHora * 60 + inicioMinuto &&
          minutoAtual + duracaoPadraoMinutos <= fimHora * 60 + fimMinuto
      })
      if (!dentroDoHorario) {
        return NextResponse.json({ error: "Este horário está fora dos dias ou períodos de atendimento do negócio." }, { status: 400 })
      }
    }

    const inicioSolicitado = dataHora.getTime()
    const fimSolicitado = inicioSolicitado + duracaoPadraoMinutos * 60 * 1000

    const agendamento = await prisma.$transaction(async (tx) => {
      const existentes = await tx.agendamento.findMany({
        where: {
          id_negocio: idNegocio,
          status: { in: ["pendente", "confirmado"] },
          data_hora: {
            gte: new Date(inicioSolicitado - duracaoPadraoMinutos * 60 * 1000),
            lt: new Date(fimSolicitado),
          },
        },
        select: { data_hora: true, duracao_minutos: true },
      })

      const conflito = existentes.some((existente) => {
        const inicioExistente = existente.data_hora.getTime()
        const fimExistente = inicioExistente + existente.duracao_minutos * 60 * 1000
        return inicioSolicitado < fimExistente && inicioExistente < fimSolicitado
      })

      if (conflito) return null

      const criado = await tx.agendamento.create({
        data: {
          id_negocio: idNegocio,
          id_cliente: sessao.id_usuario,
          data_hora: dataHora,
          duracao_minutos: duracaoPadraoMinutos,
          servico: servicoSelecionado,
          observacoes: observacoes || null,
        },
        include: {
          negocio: { select: { id_negocio: true, nome: true } },
        },
      })

      await tx.notificacao.create({
        data: {
          id_usuario: negocio.id_usuario,
          titulo: "Nova solicitação de agendamento",
          mensagem: `${sessao.nome || "Um cliente"} solicitou ${servicoSelecionado} para ${dataHora.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}.`,
          link: `/dashboard/agendamentos?id_negocio=${idNegocio}`,
        }
      })

      return criado
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable })

    if (!agendamento) {
      return NextResponse.json({ error: "Este horário já está ocupado. Escolha outro horário." }, { status: 409 })
    }

    return NextResponse.json({ agendamento }, { status: 201 })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034") {
      return NextResponse.json({ error: "Este horário acabou de ser reservado. Escolha outro horário." }, { status: 409 })
    }

    console.log("ERRO CRIAR AGENDAMENTO:", error)
    return NextResponse.json({ error: "Erro ao criar agendamento." }, { status: 500 })
  }
}
