import type { MetadataRoute } from "next"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://ladavendinha-tcc.vercel.app"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/dashboard/",
        "/cadastrar-negocio/",
        "/produtos/",
        "/editar-negocio/",
        "/editar-produto/",
        "/completar-cadastro/",
        "/mensagens/",
        "/perfil/",
        "/meus-agendamentos/",
        "/auth/google-success",
      ],
    },
    sitemap: `${siteUrl.replace(/\/$/, "")}/sitemap.xml`,
  }
}
