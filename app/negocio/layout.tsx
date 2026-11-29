import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Negócios locais",
  description: "Conheça lojas e profissionais cadastrados no Lá da Vendinha e encontre o que precisa perto de você.",
  alternates: { canonical: "/negocio" }
}

export default function NegociosLayout({ children }: { children: React.ReactNode }) {
  return children
}
