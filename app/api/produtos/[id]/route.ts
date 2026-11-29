import { NextResponse } from "next/server"
import prisma from "../../../lib/prisma"
import { exigirDonoNegocio, lerSessao } from "../../../lib/auth"
import { validarUrlImagem } from "../../../lib/imagem"

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const produto = await prisma.produto.findUnique({
      where: {
        id_produto: id
      },
      include: { negocio: { select: { id_usuario: true, status: true } } }
    })

    if (!produto) {
      return NextResponse.json(
        { error: "Produto não encontrado" },
        { status: 404 }
      )
    }

    const oculto = ["indisponivel", "pausado", "inativo", "oculto"].includes(produto.status || "") ||
      ["inativo", "pausado", "oculto"].includes(produto.negocio.status || "")
    if (oculto) {
      const sessao = await lerSessao()
      if (sessao?.id_usuario !== produto.negocio.id_usuario) {
        return NextResponse.json({ error: "Produto não encontrado" }, { status: 404 })
      }
    }

    const { negocio: _negocio, ...produtoPublico } = produto
    return NextResponse.json(produtoPublico)

  } catch (error) {
    return NextResponse.json(
      { error: "Erro ao buscar produto" },
      { status: 500 }
    )
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const produto = await prisma.produto.findUnique({
      where: { id_produto: id }
    })

    if (!produto) {
      return NextResponse.json(
        { error: "Produto não encontrado" },
        { status: 404 }
      )
    }

    const bloqueado = await exigirDonoNegocio(produto.id_negocio)

    if (bloqueado) {
      return bloqueado
    }

    const body = await req.json()
    const nome = String(body.nome || "").trim()
    const preco = Number(body.preco)

    if (!nome || !Number.isFinite(preco) || preco < 0) {
      return NextResponse.json(
        { error: "Informe um nome e um preço válido." },
        { status: 400 }
      )
    }

    const imagem = body.imagem === undefined ? produto.imagem : validarUrlImagem(body.imagem)
    if (body.imagem && !imagem) {
      return NextResponse.json({ error: "Envie a imagem pelo upload da plataforma." }, { status: 400 })
    }

    const atualizado = await prisma.produto.update({
      where: {
        id_produto: id
      },

      data: {
        nome,
        descricao: body.descricao,
        preco,
        status: body.status,
        imagem,
      }
    })

    return NextResponse.json({
      message: "Produto atualizado com sucesso",
      produto: atualizado
    })

  } catch (error) {
    return NextResponse.json(
      { error: "Erro ao atualizar produto" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const produto = await prisma.produto.findUnique({
      where: { id_produto: id }
    })

    if (!produto) {
      return NextResponse.json(
        { error: "Produto não encontrado" },
        { status: 404 }
      )
    }

    const bloqueado = await exigirDonoNegocio(produto.id_negocio)

    if (bloqueado) {
      return bloqueado
    }

    await prisma.produto.delete({
      where: {
        id_produto: id
      }
    })

    return NextResponse.json({
      message: "Produto apagado com sucesso"
    })

  } catch (error) {
    return NextResponse.json(
      { error: "Erro ao apagar produto" },
      { status: 500 }
    )
  }
}
