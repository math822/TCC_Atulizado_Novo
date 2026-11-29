import { NextResponse } from "next/server"
import prisma from "../../../lib/prisma"
import { categoriaPermiteAgendamento } from "../../../lib/agendamento"

const duracaoMinutos = 60

function minutos(hora: string) {
  const [h, m] = hora.split(":").map(Number)
  return h * 60 + m
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const idNegocio = searchParams.get("id_negocio") || ""
    const data = searchParams.get("data") || ""
    if (!idNegocio) {
      return NextResponse.json({ error: "Negócio é obrigatório." }, { status: 400 })
    }
    if (data && !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
      return NextResponse.json({ error: "Data inválida." }, { status: 400 })
    }

    const negocio = await prisma.negocio.findUnique({
      where: { id_negocio: idNegocio },
      include: {
        categoria: { select: { nome: true } },
        disponibilidades: true
      }
    })
    if (!negocio || ["inativo", "pausado", "oculto"].includes(negocio.status || "") || !negocio.agendamento_ativo || !categoriaPermiteAgendamento(negocio.categoria?.nome)) {
      return NextResponse.json({ error: "Agendamentos indisponíveis." }, { status: 404 })
    }

    const configurada = negocio.disponibilidades.length > 0
    if (!configurada || !data) {
      return NextResponse.json({ configurada, horarios: [] })
    }

    const dia = new Date(`${data}T15:00:00-03:00`).getDay()
    const intervalos = negocio.disponibilidades.filter((item) => item.dia_semana === dia)
    const agendamentos = await prisma.agendamento.findMany({
      where: {
        id_negocio: idNegocio,
        status: { in: ["pendente", "confirmado"] },
        data_hora: {
          gte: new Date(`${data}T00:00:00-03:00`),
          lt: new Date(`${data}T23:59:59-03:00`)
        }
      },
      select: { data_hora: true, duracao_minutos: true }
    })

    const agora = Date.now()
    const limite = agora + 90 * 24 * 60 * 60 * 1000
    const horarios: { horario: string; data_hora: string }[] = []

    for (const intervalo of intervalos) {
      for (let inicio = minutos(intervalo.hora_inicio); inicio + duracaoMinutos <= minutos(intervalo.hora_fim); inicio += duracaoMinutos) {
        const hora = `${String(Math.floor(inicio / 60)).padStart(2, "0")}:${String(inicio % 60).padStart(2, "0")}`
        const instante = new Date(`${data}T${hora}:00-03:00`).getTime()
        if (instante < agora + 30 * 60 * 1000 || instante > limite) continue

        const conflito = agendamentos.some((item) => {
          const inicioExistente = item.data_hora.getTime()
          return instante < inicioExistente + item.duracao_minutos * 60 * 1000 && inicioExistente < instante + duracaoMinutos * 60 * 1000
        })
        if (!conflito) horarios.push({ horario: hora, data_hora: new Date(instante).toISOString() })
      }
    }

    horarios.sort((a, b) => a.horario.localeCompare(b.horario))
    return NextResponse.json({ configurada: true, horarios })
  } catch (error) {
    console.error("ERRO AO BUSCAR HORÁRIOS:", error)
    return NextResponse.json({ error: "Erro ao buscar horários." }, { status: 500 })
  }
}
