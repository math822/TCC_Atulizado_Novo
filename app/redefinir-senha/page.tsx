import type { Metadata } from "next"
import RedefinirSenhaForm from "./RedefinirSenhaForm"

export const metadata: Metadata = {
  title: "Redefinir senha",
  description: "Crie uma nova senha para sua conta na Lá da Vendinha.",
  robots: { index: false, follow: false },
}

export default async function RedefinirSenhaPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const { token } = await searchParams
  return <RedefinirSenhaForm token={token || ""} />
}
