import type { Metadata } from "next"
import { notFound } from "next/navigation"
import prisma from "../../lib/prisma"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const caminho = `/negocio/${encodeURIComponent(id)}`

  let negocio: {
    nome: string
    descricao: string | null
    status: string | null
    fotos: { url: string }[]
  } | null = null

  try {
    negocio = await prisma.negocio.findUnique({
      where: { id_negocio: id },
      select: {
        nome: true,
        descricao: true,
        status: true,
        fotos: {
          select: { url: true },
          orderBy: [{ capa: "desc" }, { ordem: "asc" }],
          take: 1,
        },
      },
    })
  } catch (error) {
    console.error("Erro ao gerar metadados do negócio", error)
    return { title: { absolute: "Negócio local | Lá da Vendinha" } }
  }

  if (!negocio || ["inativo", "pausado", "oculto"].includes(negocio.status || "")) {
    notFound()
  }

  const descricaoBase = negocio.descricao?.trim() || `Conheça ${negocio.nome} no Lá da Vendinha.`
  const descricao = descricaoBase.length > 160 ? `${descricaoBase.slice(0, 157)}...` : descricaoBase
  const imagem = negocio.fotos[0]?.url

  return {
    title: { absolute: `${negocio.nome} | Lá da Vendinha` },
    description: descricao,
    alternates: { canonical: caminho },
    openGraph: {
      type: "website",
      title: `${negocio.nome} | Lá da Vendinha`,
      description: descricao,
      url: caminho,
      ...(imagem ? { images: [{ url: imagem, alt: negocio.nome }] } : {}),
    },
  }
}

export default function NegocioLayout({ children }: { children: React.ReactNode }) {
  return children
}
