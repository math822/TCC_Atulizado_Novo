import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Categorias",
  description: "Explore categorias e encontre negócios, produtos e serviços locais no Lá da Vendinha.",
  alternates: { canonical: "/categorias" }
}

export default function CategoriasLayout({ children }: { children: React.ReactNode }) {
  return children
}
