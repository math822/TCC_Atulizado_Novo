import { NextResponse } from "next/server"
import crypto from "crypto"
import bcrypt from "bcryptjs"
import { Prisma } from "@prisma/client"

import prisma from "../../../lib/prisma"
import { limitarRequisicao } from "../../../lib/rate-limit"

function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex")
}

export async function POST(req: Request) {
  const bloqueio = limitarRequisicao(req, "redefinir-senha", 10, 60 * 60 * 1000)
  if (bloqueio) return bloqueio

  try {
    const body = await req.json()
    const token = String(body.token || "")
    const novaSenha = String(body.novaSenha || "")

    if (!token || novaSenha.length < 8) {
      return NextResponse.json(
        { error: "Link inválido ou senha com menos de 8 caracteres." },
        { status: 400 }
      )
    }

    const tokenHash = hashToken(token)
    const senhaHash = await bcrypt.hash(novaSenha, 10)

    const redefinido = await prisma.$transaction(async (tx) => {
      const registro = await tx.tokenRedefinicaoSenha.findFirst({
        where: {
          token_hash: tokenHash,
          usado_em: null,
          expira_em: { gt: new Date() },
        },
        select: { id_token: true, id_usuario: true },
      })

      if (!registro) return false

      await tx.usuario.update({
        where: { id_usuario: registro.id_usuario },
        data: {
          senha: senhaHash,
          sessao_versao: { increment: 1 },
        },
      })

      await tx.tokenRedefinicaoSenha.update({
        where: { id_token: registro.id_token },
        data: { usado_em: new Date() },
      })

      await tx.tokenRedefinicaoSenha.updateMany({
        where: { id_usuario: registro.id_usuario, usado_em: null },
        data: { usado_em: new Date() },
      })

      return true
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable })

    if (!redefinido) {
      return NextResponse.json(
        { error: "Este link é inválido, expirou ou já foi utilizado." },
        { status: 400 }
      )
    }

    const resposta = NextResponse.json({ message: "Senha redefinida. Faça login com a nova senha." })
    resposta.cookies.set("usuario", "", { path: "/", maxAge: 0 })
    return resposta
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034") {
      return NextResponse.json(
        { error: "Este link acabou de ser utilizado. Solicite um novo link." },
        { status: 409 }
      )
    }

    console.error("ERRO AO REDEFINIR SENHA:", error)
    return NextResponse.json({ error: "Erro ao redefinir a senha." }, { status: 500 })
  }
}
