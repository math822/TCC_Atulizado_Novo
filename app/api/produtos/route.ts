import { NextResponse } from "next/server"
import prisma from "../../lib/prisma"
import { exigirDonoNegocio, sessaoObrigatoria } from "../../lib/auth"
import { validarUrlImagem } from "../../lib/imagem"

export async function GET(req: Request) {
  try {
    const sessao = await sessaoObrigatoria(null)
    if (sessao instanceof NextResponse) return sessao

    const produtos = await prisma.produto.findMany({
      where: { negocio: { id_usuario: sessao.id_usuario } },
      include: {
        negocio: {
          select: { id_negocio: true, nome: true }
        }
      },
      orderBy: {
        data_criacao: "desc"
      }
    })

    return NextResponse.json(produtos)

  } catch (error) {
    return NextResponse.json(
      { error: "Erro ao buscar produtos" },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()

    if (!body.id_negocio) {
      return NextResponse.json(
        { error: "Selecione um negócio válido." },
        { status: 400 }
      )
    }

    const bloqueado = await exigirDonoNegocio(body.id_negocio)

    if (bloqueado) {
      return bloqueado
    }

    const nome = String(body.nome || "").trim()
    const preco = Number(body.preco)

    if (!nome || !Number.isFinite(preco) || preco < 0) {
      return NextResponse.json(
        { error: "Informe um nome e um preço válido." },
        { status: 400 }
      )
    }

    const imagem = body.imagem ? validarUrlImagem(body.imagem) : null
    if (body.imagem && !imagem) {
      return NextResponse.json({ error: "Envie a imagem pelo upload da plataforma." }, { status: 400 })
    }

    const produto = await prisma.produto.create({
      data: {
        nome,
        descricao: body.descricao || null,
        preco,
        status: body.status || "disponivel",
        imagem,
        id_negocio: body.id_negocio
      }
    })

    return NextResponse.json({
      message: "Produto cadastrado com sucesso",
      produto
    })

  } catch (error) {
    return NextResponse.json(
      { error: "Erro ao cadastrar produto" },
      { status: 500 }
    )
  }
}
