import { NextResponse } from "next/server"
import prisma from "../../../../lib/prisma"
import { exigirDonoNegocio } from "../../../../lib/auth"
import { categoriaPermiteAgendamento } from "../../../../lib/agendamento"

const horaValida = (valor: unknown) => typeof valor === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(valor)

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const negocio = await prisma.negocio.findUnique({
      where: { id_negocio: id },
      include: { categoria: { select: { nome: true } } }
    })
    if (!negocio || !negocio.agendamento_ativo || !categoriaPermiteAgendamento(negocio.categoria?.nome)) {
      return NextResponse.json({ error: "Agendamentos indisponíveis." }, { status: 404 })
    }

    const disponibilidades = await prisma.disponibilidadeAgendamento.findMany({
      where: { id_negocio: id },
      orderBy: [{ dia_semana: "asc" }, { hora_inicio: "asc" }]
    })
    return NextResponse.json({ disponibilidades })
  } catch (error) {
    console.error("ERRO AO BUSCAR DISPONIBILIDADE:", error)
    return NextResponse.json({ error: "Erro ao buscar disponibilidade." }, { status: 500 })
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const bloqueado = await exigirDonoNegocio(id)
    if (bloqueado) return bloqueado

    const negocio = await prisma.negocio.findUnique({
      where: { id_negocio: id },
      include: { categoria: { select: { nome: true } } }
    })
    if (!negocio?.agendamento_ativo || !categoriaPermiteAgendamento(negocio.categoria?.nome)) {
      return NextResponse.json({ error: "Ative o atendimento com hora marcada primeiro." }, { status: 400 })
    }

    const body = await req.json()
    if (!Array.isArray(body.disponibilidades) || body.disponibilidades.length > 50) {
      return NextResponse.json({ error: "Lista de horários inválida." }, { status: 400 })
    }

    const vistas = new Set<string>()
    for (const item of body.disponibilidades) {
      const dia = Number(item.dia_semana)
      if (!Number.isInteger(dia) || dia < 0 || dia > 6 || !horaValida(item.hora_inicio) || !horaValida(item.hora_fim) || item.hora_inicio >= item.hora_fim) {
        return NextResponse.json({ error: "Informe dias e intervalos de horário válidos." }, { status: 400 })
      }
      const chave = `${dia}-${item.hora_inicio}-${item.hora_fim}`
      if (vistas.has(chave)) return NextResponse.json({ error: "Há intervalos duplicados." }, { status: 400 })
      vistas.add(chave)
    }

    await prisma.$transaction(async (tx) => {
      await tx.disponibilidadeAgendamento.deleteMany({ where: { id_negocio: id } })
      if (body.disponibilidades.length) {
        await tx.disponibilidadeAgendamento.createMany({
          data: body.disponibilidades.map((item: any) => ({
            id_negocio: id,
            dia_semana: Number(item.dia_semana),
            hora_inicio: item.hora_inicio,
            hora_fim: item.hora_fim
          }))
        })
      }
    })

    const disponibilidades = await prisma.disponibilidadeAgendamento.findMany({
      where: { id_negocio: id },
      orderBy: [{ dia_semana: "asc" }, { hora_inicio: "asc" }]
    })
    return NextResponse.json({ disponibilidades })
  } catch (error) {
    console.error("ERRO AO SALVAR DISPONIBILIDADE:", error)
    return NextResponse.json({ error: "Erro ao salvar disponibilidade." }, { status: 500 })
  }
}
