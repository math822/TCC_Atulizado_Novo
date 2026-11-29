import { NextResponse } from "next/server"
import crypto from "crypto"
import bcrypt from "bcryptjs"
import prisma from "../../../../lib/prisma"
import { opcoesCookieSessao } from "../../../../lib/auth"
import { criarCookieSessao } from "../../../../lib/sessao"
import { destinoInternoSeguro } from "../../../../lib/redirect"
import { VERSOES_LEGAIS } from "../../../../lib/legal"
import { limitarRequisicao } from "../../../../lib/rate-limit"

export async function GET(req: Request) {
  const bloqueio = limitarRequisicao(req, "google-callback", 30, 60 * 60 * 1000)
  if (bloqueio) return bloqueio

  try {
    const { searchParams } = new URL(req.url)

    const code = searchParams.get("code")
    const state = searchParams.get("state")
    const error = searchParams.get("error")

    const cookieHeader = req.headers.get("cookie") || ""

    const stateMatch = cookieHeader.match(
      /(?:^|;\s*)google_oauth_state=([^;]+)/
    )

    const origemMatch = cookieHeader.match(
      /(?:^|;\s*)google_oauth_origem=([^;]+)/
    )

    const cookieState = stateMatch
      ? decodeURIComponent(stateMatch[1])
      : null

    const origem =
      origemMatch &&
      decodeURIComponent(origemMatch[1]) === "cadastro"
        ? "cadastro"
        : "login"

    const tipoMatch = cookieHeader.match(
      /(?:^|;\s*)google_oauth_tipo=([^;]+)/
    )

    const tipoSolicitado =
      tipoMatch &&
      decodeURIComponent(tipoMatch[1]) === "empreendedor"
        ? "empreendedor"
        : "cliente"

    const redirectMatch = cookieHeader.match(
      /(?:^|;\s*)google_oauth_redirect=([^;]+)/
    )

    const redirect = redirectMatch
      ? destinoInternoSeguro(decodeURIComponent(redirectMatch[1]))
      : null

    const consentimentoMatch = cookieHeader.match(
      /(?:^|;\s*)google_oauth_consentimento=([^;]+)/
    )
    const consentimento = consentimentoMatch
      ? decodeURIComponent(consentimentoMatch[1]) === "1"
      : false

    // =====================================================
    // GOOGLE RETORNOU ERRO
    // =====================================================

    if (error) {
      console.error(
        "GOOGLE RETORNOU ERRO:",
        error
      )

      return NextResponse.redirect(
        new URL(
          `/auth/google-success?erro=google`,
          req.url
        )
      )
    }

    // =====================================================
    // CODE NÃO EXISTE
    // =====================================================

    if (!code) {
      console.error(
        "GOOGLE NÃO RETORNOU O CODE"
      )

      return NextResponse.redirect(
        new URL(
          `/auth/google-success?erro=code`,
          req.url
        )
      )
    }

    // =====================================================
    // VALIDAR STATE
    // =====================================================

    if (
      !state ||
      !cookieState ||
      state !== cookieState
    ) {
      console.error(
        "STATE DO GOOGLE INVÁLIDO"
      )

      return NextResponse.redirect(
        new URL(
          `/auth/google-success?erro=state`,
          req.url
        )
      )
    }

    // =====================================================
    // CREDENCIAIS
    // =====================================================

    const clientId =
      process.env.GOOGLE_CLIENT_ID

    const clientSecret =
      process.env.GOOGLE_CLIENT_SECRET

    const redirectUri =
      process.env.GOOGLE_REDIRECT_URI ||
      "http://localhost:3000/api/auth/google/callback"

    if (!clientId || !clientSecret) {
      console.error(
        "GOOGLE_CLIENT_ID ou GOOGLE_CLIENT_SECRET não configurado."
      )

      return NextResponse.redirect(
        new URL(
          `/auth/google-success?erro=config`,
          req.url
        )
      )
    }

    // =====================================================
    // TROCAR CODE PELO TOKEN
    // =====================================================

    const tokenResponse = await fetch(
      "https://oauth2.googleapis.com/token",
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams({
          code,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: redirectUri,
          grant_type: "authorization_code"
        })
      }
    )

    const tokenData =
      await tokenResponse.json()

    if (
      !tokenResponse.ok ||
      !tokenData.access_token
    ) {
      console.error(
        "ERRO AO PEGAR TOKEN DO GOOGLE:",
        tokenData
      )

      return NextResponse.redirect(
        new URL(
          `/auth/google-success?erro=token`,
          req.url
        )
      )
    }

    // =====================================================
    // PEGAR DADOS DO GOOGLE
    // =====================================================

    const userResponse = await fetch(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      {
        headers: {
          Authorization:
            `Bearer ${tokenData.access_token}`
        }
      }
    )

    const googleUser =
      await userResponse.json()

    if (
      !userResponse.ok ||
      !googleUser.email
    ) {
      console.error(
        "ERRO AO PEGAR USUÁRIO DO GOOGLE:",
        googleUser
      )

      return NextResponse.redirect(
        new URL(
          `/auth/google-success?erro=user`,
          req.url
        )
      )
    }

    // =====================================================
    // DADOS DO USUÁRIO
    // =====================================================

    const email = String(
      googleUser.email
    )
      .trim()
      .toLowerCase()

    const nome =
      googleUser.name ||
      email.split("@")[0]

    const fotoPerfil =
      googleUser.picture || null

    // =====================================================
    // PROCURAR NO BANCO
    // =====================================================

    let usuario =
      await prisma.usuario.findUnique({
        where: {
          email
        }
      })

    let precisaCompletarCadastro = false

    // =====================================================
    // CRIAR SE NÃO EXISTIR
    // =====================================================

    if (!usuario) {
      if (!consentimento) {
        return NextResponse.redirect(
          new URL(`/auth/google-success?erro=consentimento`, req.url)
        )
      }

      const senhaAleatoria =
        crypto.randomBytes(32).toString("hex")

      const senhaHash =
        await bcrypt.hash(
          senhaAleatoria,
          10
        )

      const ehNovoEmpreendedor =
        origem === "cadastro" &&
        tipoSolicitado === "empreendedor"

      usuario =
        await prisma.usuario.create({
          data: {
            nome,
            email,
            senha: senhaHash,
            tipo: ehNovoEmpreendedor ? "empreendedor" : "cliente",
            foto_perfil: fotoPerfil,
            consentimentos: {
              create: {
                politica_privacidade: VERSOES_LEGAIS.politica_privacidade,
                termos_uso: VERSOES_LEGAIS.termos_uso,
                aceito: true,
              },
            },
          }
        })

      // Empreendedor criado pelo Google ainda precisa informar o CNPJ.
      precisaCompletarCadastro = ehNovoEmpreendedor

      console.log(
        "USUÁRIO CRIADO PELO GOOGLE:",
        email
      )
    } else {
      // ===================================================
      // ATUALIZAR FOTO SE NECESSÁRIO
      // ===================================================

      if (
        !usuario.foto_perfil &&
        fotoPerfil
      ) {
        usuario =
          await prisma.usuario.update({
            where: {
              id_usuario:
                usuario.id_usuario
            },
            data: {
              foto_perfil:
                fotoPerfil
            }
          })
      }

      console.log(
        "USUÁRIO EXISTENTE:",
        email
      )
    }

    if (
      usuario.tipo !== "cliente" &&
      usuario.tipo !== "empreendedor"
    ) {
      return NextResponse.redirect(
        new URL(
          `/auth/google-success?erro=tipo`,
          req.url
        )
      )
    }

    // =====================================================
    // DADOS SEGUROS
    // =====================================================

    const usuarioSeguro = {
      id_usuario:
        usuario.id_usuario,

      nome:
        usuario.nome,

      email:
        usuario.email,

      telefone:
        usuario.telefone,

      tipo:
        usuario.tipo,

      cnpj:
        usuario.cnpj,

      foto_perfil:
        usuario.foto_perfil,

      sessao_versao:
        usuario.sessao_versao
    }

    // =====================================================
    // REDIRECIONAR
    // =====================================================

    const sucesso = new URL(
      `/auth/google-success?origem=${origem}${precisaCompletarCadastro ? "&completar=1" : ""}`,
      req.url
    )

    if (redirect) {
      sucesso.searchParams.set("redirect", redirect)
    }

    const resposta = NextResponse.redirect(sucesso)

    /*
      IMPORTANTE:

      NÃO usamos encodeURIComponent aqui.

      O próprio Next.js cuida da codificação
      do valor do cookie.
    */

    resposta.cookies.set(
      "google_login_user",
      JSON.stringify(usuarioSeguro),
      {
        httpOnly: true,
        secure:
          process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 300,
        path: "/"
      }
    )

    resposta.cookies.set(
      "usuario",
      await criarCookieSessao(usuarioSeguro),
      opcoesCookieSessao()
    )

    // =====================================================
    // APAGAR COOKIES TEMPORÁRIOS
    // =====================================================

    resposta.cookies.set(
      "google_oauth_state",
      "",
      {
        httpOnly: true,
        secure:
          process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 0,
        path: "/"
      }
    )

    resposta.cookies.set(
      "google_oauth_origem",
      "",
      {
        httpOnly: true,
        secure:
          process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 0,
        path: "/"
      }
    )

    resposta.cookies.set(
      "google_oauth_tipo",
      "",
      {
        httpOnly: true,
        secure:
          process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 0,
        path: "/"
      }
    )

    resposta.cookies.set(
      "google_oauth_redirect",
      "",
      {
        httpOnly: true,
        secure:
          process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 0,
        path: "/"
      }
    )

    resposta.cookies.set(
      "google_oauth_consentimento",
      "",
      {
        httpOnly: true,
        secure:
          process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 0,
        path: "/"
      }
    )

    return resposta

  } catch (error) {
    console.error(
      "ERRO GERAL CALLBACK GOOGLE:",
      error
    )

    return NextResponse.redirect(
      new URL(
        `/auth/google-success?erro=server`,
        req.url
      )
    )
  }
}