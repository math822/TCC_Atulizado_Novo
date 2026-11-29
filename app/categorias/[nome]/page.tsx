import { notFound } from "next/navigation"
import prisma from "../../lib/prisma"
import CategoriaConteudo from "./CategoriaConteudo"

export default async function CategoriaPage({
  params,
}: {
  params: Promise<{ nome: string }>
}) {
  const { nome } = await params
  const categoria = decodeURIComponent(nome)

  const encontrada = await prisma.categoria.findFirst({
    where: { nome: categoria },
    select: { id_categoria: true },
  })

  if (!encontrada) notFound()

  return <CategoriaConteudo params={params} />
}
