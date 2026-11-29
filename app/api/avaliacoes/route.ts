import { NextResponse } from "next/server"
import { Prisma } from "@prisma/client"
import prisma from "../../lib/prisma"
import { sessaoObrigatoria } from "../../lib/auth"
import { limitarRequisicao } from "../../lib/rate-limit"

export async function POST(req: Request) {
  const bloqueio = limitarRequisicao(req, "avaliacao", 30, 60 * 60 * 1000)
  if (bloqueio) return bloqueio

  try {
    const body = await req.json()
    const sessao = await sessaoObrigatoria(body.id_usuario)
    if (sessao instanceof NextResponse) return sessao

    if (!body.id_negocio) {
      return NextResponse.json({ error: "Negócio não informado" }, { status: 400 })
    }

    const nota = Number(body.nota)
    if (!Number.isInteger(nota) || nota < 1 || nota > 5) {
      return NextResponse.json({ error: "A nota deve ser um número inteiro de 1 a 5." }, { status: 400 })
    }

    const negocio = await prisma.negocio.findUnique({
      where: { id_negocio: body.id_negocio },
      select: { id_usuario: true }
    })

    if (!negocio) {
      return NextResponse.json({ error: "Negócio não encontrado" }, { status: 404 })
    }

    if (negocio.id_usuario === sessao.id_usuario) {
      return NextResponse.json({ error: "Você não pode avaliar o próprio negócio." }, { status: 403 })
    }

    const comentario = body.comentario ? String(body.comentario).trim() : null

    const avaliacao = await prisma.$transaction(async (tx) => {
      const salva = await tx.avaliacao.upsert({
        where: {
          id_usuario_id_negocio: {
            id_usuario: sessao.id_usuario,
            id_negocio: body.id_negocio
          }
        },
        create: {
          nota,
          comentario,
          id_usuario: sessao.id_usuario,
          id_negocio: body.id_negocio
        },
        update: { nota, comentario }
      })

      const resumo = await tx.avaliacao.aggregate({
        where: { id_negocio: body.id_negocio },
        _avg: { nota: true }
      })

      await tx.negocio.update({
        where: { id_negocio: body.id_negocio },
        data: { media_avaliacao: Number((resumo._avg.nota || 0).toFixed(1)) }
      })

      return salva
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable })

    return NextResponse.json({
      message: "Avaliação salva com sucesso",
      avaliacao
    })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034") {
      return NextResponse.json({ error: "A avaliação foi alterada por outra pessoa. Tente novamente." }, { status: 409 })
    }
    console.error("ERRO AO SALVAR AVALIAÇÃO:", error)
    return NextResponse.json({ error: "Erro ao cadastrar avaliação" }, { status: 500 })
  }
}
