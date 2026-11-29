import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

import { lerCookieSessao } from "./app/lib/sessao"
import { destinoInternoSeguro } from "./app/lib/redirect"

interface Sessao {
  id_usuario?: string
  tipo?: string
}

async function lerSessao(request: NextRequest): Promise<Sessao | null> {
  const cookie = request.cookies.get("usuario")
  return (await lerCookieSessao(cookie?.value)) as Sessao | null
}

const rotasEmpreendedor = [
  "/dashboard",
  "/cadastrar-negocio",
  "/produtos",
  "/editar-negocio",
  "/editar-produto",
  "/completar-cadastro"
]

const rotasLogados = [
  "/mensagens",
  "/perfil",
  "/meus-agendamentos"
]

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  const sessao = await lerSessao(request)
  const logado = Boolean(sessao?.id_usuario)
  const ehEmpreendedor = sessao?.tipo === "empreendedor"

  const precisaEmpreendedor = rotasEmpreendedor.some((rota) =>
    pathname.startsWith(rota)
  )
  const precisaLogado = rotasLogados.some((rota) =>
    pathname.startsWith(rota)
  )

  if ((precisaEmpreendedor || precisaLogado) && !logado) {
    const destino = new URL("/login", request.url)
    const retorno = destinoInternoSeguro(`${pathname}${request.nextUrl.search}`)
    destino.searchParams.set("redirect", retorno || pathname)
    return NextResponse.redirect(destino)
  }

  if (logado && precisaEmpreendedor && !ehEmpreendedor) {
    const destino = new URL("/", request.url)
    destino.searchParams.set("acesso", "negado")
    return NextResponse.redirect(destino)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/cadastrar-negocio/:path*",
    "/produtos/:path*",
    "/editar-negocio/:path*",
    "/editar-produto/:path*",
    "/completar-cadastro/:path*",
    "/mensagens/:path*",
    "/perfil/:path*",
    "/meus-agendamentos/:path*"
  ]
}
