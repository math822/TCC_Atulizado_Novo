import type { Metadata } from "next"
import { notFound } from "next/navigation"
import prisma from "../../lib/prisma"

const imagens: Record<string, string> = {
  Artesanato: "/categorias/artesanato-futuro.png",
  Beleza: "/categorias/beleza-futuro.png",
  Alimentação: "/categorias/alimentacao-futuro.png",
  Informática: "/categorias/informatica-futuro.png",
  Moda: "/categorias/moda-futuro.png",
  Serviços: "/categorias/servicos-futuro.png",
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ nome: string }>
}): Promise<Metadata> {
  const { nome: parametro } = await params
  const nome = decodeURIComponent(parametro)
  const caminho = `/categorias/${encodeURIComponent(nome)}`

  let categoria: { nome: string; descricao: string | null } | null
  try {
    categoria = await prisma.categoria.findFirst({
      where: { nome },
      select: { nome: true, descricao: true },
    })
  } catch (error) {
    console.error("Erro ao gerar metadados da categoria", error)
    return { title: { absolute: `${nome} | Lá da Vendinha` } }
  }

  if (!categoria) {
    notFound()
  }

  const descricao = categoria.descricao || `Encontre negócios e profissionais da categoria ${categoria.nome}.`
  const imagem = imagens[categoria.nome] || "/categorias/alimentacao-futuro.png"

  return {
    title: { absolute: `${categoria.nome} | Lá da Vendinha` },
    description: descricao,
    alternates: { canonical: caminho },
    openGraph: {
      type: "website",
      title: `${categoria.nome} | Lá da Vendinha`,
      description: descricao,
      url: caminho,
      images: [{ url: imagem, alt: `Categoria ${categoria.nome}` }],
    },
  }
}

export default function CategoriaLayout({ children }: { children: React.ReactNode }) {
  return children
}
