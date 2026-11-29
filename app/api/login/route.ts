import { NextResponse } from "next/server"
import prisma from "../../lib/prisma"
import { opcoesCookieSessao } from "../../lib/auth"
import { criarCookieSessao } from "../../lib/sessao"
import bcrypt from "bcryptjs"

export async function POST(req: Request) {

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

    const usuario =
      await prisma.usuario.findUnique({

        where: {
          email
        }

      })

    if (!usuario) {

      return NextResponse.json(
        { error: "Email ou senha incorretos" },
        { status: 401 }
      )

    }

    if (usuario.tipo !== "cliente" && usuario.tipo !== "empreendedor") {
      return NextResponse.json(
        { error: "Tipo de usuário não permitido" },
        { status: 403 }
      )
    }

    const senhaCorreta =
      await bcrypt.compare(
        senha,
        usuario.senha
      )

    if (!senhaCorreta) {

      return NextResponse.json(
        { error: "Email ou senha incorretos" },
        { status: 401 }
      )

    }

    const resposta = NextResponse.json({

      message: "Login realizado com sucesso",

      usuario: {

        id_usuario: usuario.id_usuario,
        nome: usuario.nome,
        email: usuario.email,
        tipo: usuario.tipo,
        sessao_versao: usuario.sessao_versao

      }

    })

    resposta.cookies.set(
      "usuario",
      await criarCookieSessao({
        id_usuario: usuario.id_usuario,
        nome: usuario.nome,
        email: usuario.email,
        tipo: usuario.tipo,
        sessao_versao: usuario.sessao_versao
      }),

      opcoesCookieSessao()
    )

    return resposta

  } catch (error) {

    return NextResponse.json(
      { error: "Erro ao fazer login" },
      { status: 500 }
    )

  }

}