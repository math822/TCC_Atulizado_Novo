import { NextResponse } from "next/server"
import { Prisma } from "@prisma/client"
import prisma from "../../../lib/prisma"
import { lerSessao } from "../../../lib/auth"
import { podeAtualizarAgendamento, statusAgendamento } from "../../../lib/agendamento"

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const sessao = await lerSessao()
    if (!sessao) {
      return NextResponse.json({ error: "Faça login para continuar." }, { status: 401 })
    }

    const usuario = await prisma.usuario.findUnique({
      where: { id_usuario: sessao.id_usuario },
      select: { tipo: true },
    })
    if (!usuario) {
      return NextResponse.json({ error: "Faça login para continuar." }, { status: 401 })
    }

    const body = await req.json()
    const novoStatus = String(body.status || "")
    if (!Object.prototype.hasOwnProperty.call(statusAgendamento, novoStatus)) {
      return NextResponse.json({ error: "Status de agendamento inválido." }, { status: 400 })
    }

    const agendamento = await prisma.agendamento.findUnique({
      where: { id_agendamento: id },
      include: { negocio: { select: { id_usuario: true } } },
    })

    if (!agendamento) {
      return NextResponse.json({ error: "Agendamento não encontrado." }, { status: 404 })
    }

    const ehCliente = usuario.tipo === "cliente" && agendamento.id_cliente === sessao.id_usuario
    const ehEmpreendedor =
      (usuario.tipo === "empreendedor" || usuario.tipo === "admin") &&
      agendamento.negocio.id_usuario === sessao.id_usuario

    if (!ehCliente && !ehEmpreendedor) {
      return NextResponse.json({ error: "Você não tem permissão sobre este agendamento." }, { status: 403 })
    }

    const papel = ehEmpreendedor ? "empreendedor" : "cliente"
    if (!podeAtualizarAgendamento(papel, agendamento.status, novoStatus as keyof typeof statusAgendamento)) {
      return NextResponse.json({ error: "Esta alteração não é permitida para o status atual." }, { status: 409 })
    }

    const atualizado = await prisma.$transaction(async (tx) => {
      if (novoStatus === "confirmado") {
        const inicio = agendamento.data_hora.getTime()
        const fim = inicio + agendamento.duracao_minutos * 60 * 1000

        const existentes = await tx.agendamento.findMany({
          where: {
            id_negocio: agendamento.id_negocio,
            id_agendamento: { not: id },
            status: { in: ["pendente", "confirmado"] },
            data_hora: {
              gte: new Date(inicio - agendamento.duracao_minutos * 60 * 1000),
              lt: new Date(fim),
            },
          },
          select: { data_hora: true, duracao_minutos: true },
        })

        const conflito = existentes.some((existente) => {
          const inicioExistente = existente.data_hora.getTime()
          const fimExistente = inicioExistente + existente.duracao_minutos * 60 * 1000
          return inicio < fimExistente && inicioExistente < fim
        })

        if (conflito) return null
      }

      const atualizado = await tx.agendamento.update({
        where: { id_agendamento: id, status: agendamento.status },
        data: { status: novoStatus as keyof typeof statusAgendamento },
        include: {
          negocio: { select: { id_negocio: true, nome: true } },
          cliente: { select: { id_usuario: true, nome: true, telefone: true } },
        },
      })

      const destinatario = papel === "cliente" ? agendamento.negocio.id_usuario : agendamento.id_cliente
      await tx.notificacao.create({
        data: {
          id_usuario: destinatario,
          titulo: `Agendamento ${statusAgendamento[novoStatus as keyof typeof statusAgendamento].toLowerCase()}`,
          mensagem: `${agendamento.servico} · ${agendamento.data_hora.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}`,
          link: destinatario === agendamento.id_cliente
            ? "/meus-agendamentos"
            : `/dashboard/agendamentos?id_negocio=${agendamento.id_negocio}`,
        }
      })

      return atualizado
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable })

    if (!atualizado) {
      return NextResponse.json({ error: "Este horário já está ocupado." }, { status: 409 })
    }

    return NextResponse.json({ agendamento: atualizado })
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      (error.code === "P2034" || error.code === "P2025")
    ) {
      return NextResponse.json({ error: "Este agendamento foi alterado por outra pessoa. Atualize a lista." }, { status: 409 })
    }

    console.log("ERRO ATUALIZAR AGENDAMENTO:", error)
    return NextResponse.json({ error: "Erro ao atualizar agendamento." }, { status: 500 })
  }
}
