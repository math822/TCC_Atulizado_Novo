import { NextResponse } from "next/server"
import prisma from "../../../../lib/prisma"
import { exigirDonoNegocio } from "../../../../lib/auth"
import { validarUrlImagem } from "../../../../lib/imagem"

const LIMITE_FOTOS = 10

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const bloqueado = await exigirDonoNegocio(id)
    if (bloqueado) return bloqueado

    const body = await req.json()
    const url = validarUrlImagem(body.url)
    if (!url) {
      return NextResponse.json({ error: "URL de imagem inválida." }, { status: 400 })
    }

    const total = await prisma.foto.count({ where: { id_negocio: id } })
    if (total >= LIMITE_FOTOS) {
      return NextResponse.json({ error: "O limite é de 10 fotos por negócio." }, { status: 400 })
    }

    const foto = await prisma.foto.create({
      data: { url, id_negocio: id, ordem: total, capa: total === 0 }
    })
    return NextResponse.json({ foto }, { status: 201 })
  } catch (error) {
    console.error("ERRO AO ADICIONAR FOTO:", error)
    return NextResponse.json({ error: "Erro ao adicionar foto." }, { status: 500 })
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

    const body = await req.json()
    const fotos = await prisma.foto.findMany({ where: { id_negocio: id } })
    const ids = new Set(fotos.map((foto) => foto.id_foto))

    await prisma.$transaction(async (tx) => {
      if (body.capa_id) {
        if (!ids.has(body.capa_id)) throw new Error("Foto inválida")
        await tx.foto.updateMany({ where: { id_negocio: id }, data: { capa: false } })
        await tx.foto.update({ where: { id_foto: body.capa_id }, data: { capa: true } })
      }

      if (Array.isArray(body.fotos)) {
        for (const [ordem, item] of body.fotos.entries()) {
          if (!item?.id_foto || !ids.has(item.id_foto)) throw new Error("Foto inválida")
          await tx.foto.update({ where: { id_foto: item.id_foto }, data: { ordem } })
        }
      }
    })

    const atualizadas = await prisma.foto.findMany({
      where: { id_negocio: id },
      orderBy: [{ capa: "desc" }, { ordem: "asc" }, { id_foto: "asc" }]
    })
    return NextResponse.json({ fotos: atualizadas })
  } catch (error) {
    console.error("ERRO AO ATUALIZAR FOTOS:", error)
    return NextResponse.json({ error: "Erro ao atualizar fotos." }, { status: 400 })
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const bloqueado = await exigirDonoNegocio(id)
    if (bloqueado) return bloqueado

    const { searchParams } = new URL(req.url)
    const idFoto = searchParams.get("id_foto")
    if (!idFoto) return NextResponse.json({ error: "Foto não informada." }, { status: 400 })

    const foto = await prisma.foto.findFirst({ where: { id_foto: idFoto, id_negocio: id } })
    if (!foto) return NextResponse.json({ error: "Foto não encontrada." }, { status: 404 })

    await prisma.$transaction(async (tx) => {
      await tx.foto.delete({ where: { id_foto: idFoto } })
      if (foto.capa) {
        const proxima = await tx.foto.findFirst({
          where: { id_negocio: id },
          orderBy: [{ ordem: "asc" }, { id_foto: "asc" }]
        })
        if (proxima) await tx.foto.update({ where: { id_foto: proxima.id_foto }, data: { capa: true } })
      }
    })

    const restantes = await prisma.foto.findMany({
      where: { id_negocio: id },
      orderBy: [{ capa: "desc" }, { ordem: "asc" }, { id_foto: "asc" }]
    })
    return NextResponse.json({ fotos: restantes })
  } catch (error) {
    console.error("ERRO AO EXCLUIR FOTO:", error)
    return NextResponse.json({ error: "Erro ao excluir foto." }, { status: 500 })
  }
}
