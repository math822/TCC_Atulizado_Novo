import type { MetadataRoute } from "next"
import prisma from "./lib/prisma"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://ladavendinha-tcc.vercel.app"
export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl.replace(/\/$/, "")
  const paginas: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "daily", priority: 1 },
    { url: `${base}/categorias`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/negocio`, changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/sobre`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/politica-privacidade`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/termos`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/login`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${base}/cadastro`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/recuperar-senha`, changeFrequency: "monthly", priority: 0.1 },
  ]

  try {
    const [categorias, negocios] = await Promise.all([
      prisma.categoria.findMany({ select: { nome: true } }),
      prisma.negocio.findMany({
        where: {
          OR: [
            { status: null },
            { status: { notIn: ["inativo", "pausado", "oculto"] } },
          ],
        },
        select: { id_negocio: true, data_criacao: true },
      }),
    ])

    paginas.push(
      ...categorias.map((categoria) => ({
        url: `${base}/categorias/${encodeURIComponent(categoria.nome)}`,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
      ...negocios.map((negocio) => ({
        url: `${base}/negocio/${negocio.id_negocio}`,
        lastModified: negocio.data_criacao,
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })),
    )
  } catch (error) {
    console.error("Erro ao gerar sitemap dinâmico", error)
  }

  return paginas
}
