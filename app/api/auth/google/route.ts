import { NextResponse } from "next/server"
import crypto from "crypto"
import { destinoInternoSeguro } from "../../../lib/redirect"
import { limitarRequisicao } from "../../../lib/rate-limit"

export async function GET(req: Request) {
  const bloqueio = limitarRequisicao(req, "google-oauth", 30, 60 * 60 * 1000)
  if (bloqueio) return bloqueio

  try {
    const clientId = process.env.GOOGLE_CLIENT_ID

    if (!clientId) {
      return NextResponse.json(
        {
          error: "GOOGLE_CLIENT_ID não configurado no .env"
        },
        { status: 500 }
      )
    }

    const { searchParams } = new URL(req.url)

    const origem =
      searchParams.get("origem") === "cadastro"
        ? "cadastro"
        : "login"

    const tipo =
      searchParams.get("tipo") === "empreendedor"
        ? "empreendedor"
        : "cliente"

    const redirect = destinoInternoSeguro(searchParams.get("redirect"))
    const consentimento = searchParams.get("consentimento") === "1"

    const redirectUri =
      process.env.GOOGLE_REDIRECT_URI ||
      "http://localhost:3000/api/auth/google/callback"

    const state = crypto.randomBytes(32).toString("hex")

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid email profile",
      state,
      access_type: "offline",
      prompt: "select_account",
    })

    const googleUrl =
      `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`

    const resposta = NextResponse.redirect(googleUrl)

    resposta.cookies.set("google_oauth_state", state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 600,
      path: "/",
    })

    resposta.cookies.set("google_oauth_origem", origem, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 600,
      path: "/",
    })

    resposta.cookies.set("google_oauth_tipo", tipo, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 600,
      path: "/",
    })

    resposta.cookies.set("google_oauth_redirect", redirect || "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: redirect ? 600 : 0,
      path: "/",
    })

    resposta.cookies.set("google_oauth_consentimento", consentimento ? "1" : "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: consentimento ? 600 : 0,
      path: "/",
    })

    return resposta
  } catch (error) {
    console.error("ERRO AO INICIAR GOOGLE:", error)

    return NextResponse.json(
      {
        error: "Não foi possível iniciar o login com Google."
      },
      { status: 500 }
    )
  }
}