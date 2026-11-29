import { NextResponse } from "next/server"
import prisma from "../../lib/prisma"
import { sessaoObrigatoria } from "../../lib/auth"

export async function GET() {
  try {
    const sessao = await sessaoObrigatoria()
    if (sessao instanceof NextResponse) return sessao

    const notificacoes = await prisma.notificacao.findMany({
      where: { id_usuario: sessao.id_usuario },
      orderBy: { data: "desc" },
      take: 30
    })
    return NextResponse.json({ notificacoes })
  } catch (error) {
    console.error("ERRO AO LISTAR NOTIFICAÇÕES:", error)
    return NextResponse.json({ error: "Erro ao carregar notificações." }, { status: 500 })
  }
}

export async function PATCH(req: Request) {
  try {
    const sessao = await sessaoObrigatoria()
    if (sessao instanceof NextResponse) return sessao

    const body = await req.json()
    if (body.todas) {
      await prisma.notificacao.updateMany({
        where: { id_usuario: sessao.id_usuario, lida: false },
        data: { lida: true }
      })
    } else if (body.id_notificacao) {
      await prisma.notificacao.updateMany({
        where: { id_notificacao: String(body.id_notificacao), id_usuario: sessao.id_usuario },
        data: { lida: true }
      })
    } else {
      return NextResponse.json({ error: "Notificação não informada." }, { status: 400 })
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error("ERRO AO MARCAR NOTIFICAÇÃO:", error)
    return NextResponse.json({ error: "Erro ao atualizar notificação." }, { status: 500 })
  }
}
