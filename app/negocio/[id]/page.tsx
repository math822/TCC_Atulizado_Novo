import { notFound } from "next/navigation"
import prisma from "../../lib/prisma"
import NegocioConteudo from "./NegocioConteudo"

export default async function NegocioPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const negocio = await prisma.negocio.findUnique({
    where: { id_negocio: id },
    select: { status: true },
  })

  if (!negocio || ["inativo", "pausado", "oculto"].includes(negocio.status || "")) {
    notFound()
  }

  return <NegocioConteudo params={params} />
}
