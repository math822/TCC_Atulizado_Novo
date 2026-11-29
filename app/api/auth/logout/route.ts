import { NextResponse } from "next/server"
import prisma from "../../../lib/prisma"
import { lerSessao } from "../../../lib/auth"

export async function POST() {
  try {
    const sessao = await lerSessao()
    if (sessao) {
      await prisma.usuario.updateMany({
        where: { id_usuario: sessao.id_usuario },
        data: { sessao_versao: { increment: 1 } },
      })
    }
  } catch (error) {
    console.error("ERRO AO REVOGAR SESSÃO:", error)
  }

  const resposta = NextResponse.json({
    message: "Logout realizado com sucesso"
  })

  for (const nome of ["usuario", "google_login_user"]) {
    resposta.cookies.set(nome, "", {
      path: "/",
      maxAge: 0,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax"
    })
  }

  return resposta
}