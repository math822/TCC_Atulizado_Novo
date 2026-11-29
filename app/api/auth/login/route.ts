import { NextResponse } from "next/server"
import prisma from "../../../lib/prisma"
import { opcoesCookieSessao } from "../../../lib/auth"
import { criarCookieSessao } from "../../../lib/sessao"
import { limitarRequisicao } from "../../../lib/rate-limit"
import bcrypt from "bcryptjs"

export async function POST(req: Request) {
  const bloqueio = limitarRequisicao(req, "login", 10, 15 * 60 * 1000)
  if (bloqueio) return bloqueio

  try {
    const body = await req.json()
    const email = String(body.email || "").trim().toLowerCase()
    const senha = String(body.senha || "")

    if (!email || !senha) {
      return NextResponse.json(
        { error: "Informe email e senha" },
        { status: 400 }
      )
    }

    const usuario = await prisma.usuario.findUnique({
      where: { email }
    })

    if (!usuario) {
      return NextResponse.json(
        { error: "Email ou senha incorretos" },
        { status: 401 }
      )
    }

    if (usuario.tipo !== "cliente" && usuario.tipo !== "empreendedor") {
      return NextResponse.json(
        { error: "Conta não autorizada" },
        { status: 403 }
      )
    }

    const senhaCorreta = await bcrypt.compare(senha, usuario.senha)

    if (!senhaCorreta) {
      return NextResponse.json(
        { error: "Email ou senha incorretos" },
        { status: 401 }
      )
    }

    const usuarioSeguro = {
      id_usuario: usuario.id_usuario,
      nome: usuario.nome,
      email: usuario.email,
      telefone: usuario.telefone,
      tipo: usuario.tipo,
      cnpj: usuario.cnpj,
      foto_perfil: usuario.foto_perfil,
      sessao_versao: usuario.sessao_versao
    }

    const resposta = NextResponse.json({
      message: "Login realizado com sucesso",
      usuario: usuarioSeguro
    })

    resposta.cookies.set("usuario", await criarCookieSessao(usuarioSeguro), opcoesCookieSessao())

    return resposta

  } catch (error) {
    return NextResponse.json(
      { error: "Erro interno no login" },
      { status: 500 }
    )
  }
}