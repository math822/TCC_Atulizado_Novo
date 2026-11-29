import type { Metadata } from "next"
import prisma from "../lib/prisma"
import CategoriasConteudo from "./CategoriasConteudo"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Categorias",
  description: "Encontre negócios e profissionais locais por categoria na Lá da Vendinha.",
  alternates: { canonical: "/categorias" },
}

export default async function CategoriasPage() {
  const categorias = await prisma.categoria.findMany({
    orderBy: { nome: "asc" },
  }).catch(() => [])

  return <CategoriasConteudo initialCategorias={categorias} />
}
