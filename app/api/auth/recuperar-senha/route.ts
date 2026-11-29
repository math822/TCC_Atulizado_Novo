import { NextResponse } from "next/server"
import crypto from "crypto"

import prisma from "../../../lib/prisma"
import { limitarRequisicao } from "../../../lib/rate-limit"

function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex")
}

function escaparHtml(valor: string) {
  const entidades: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }
  return valor.replace(/[&<>"']/g, (caractere) => entidades[caractere] || caractere)
}

export async function POST(req: Request) {
  const bloqueio = limitarRequisicao(req, "recuperar-senha", 5, 60 * 60 * 1000)
  if (bloqueio) return bloqueio

  try {
    const body = await req.json()
    const email = String(body.email || "").trim().toLowerCase()

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Informe um e-mail válido." }, { status: 400 })
    }

    const apiKey = process.env.RESEND_API_KEY
    const remetente = process.env.EMAIL_FROM
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL
      || (process.env.NODE_ENV === "production" ? null : "http://localhost:3000")

    if (!apiKey || !remetente || !baseUrl) {
      return NextResponse.json(
        { error: "O envio de e-mails de recuperação está temporariamente indisponível." },
        { status: 503 }
      )
    }

    const usuario = await prisma.usuario.findUnique({
      where: { email },
      select: { id_usuario: true, nome: true },
    })

    if (usuario) {
      const token = crypto.randomBytes(32).toString("base64url")
      const agora = new Date()

      await prisma.$transaction(async (tx) => {
        await tx.tokenRedefinicaoSenha.deleteMany({
          where: { expira_em: { lt: agora } },
        })

        await tx.tokenRedefinicaoSenha.updateMany({
          where: { id_usuario: usuario.id_usuario, usado_em: null },
          data: { usado_em: agora },
        })

        await tx.tokenRedefinicaoSenha.create({
          data: {
            id_usuario: usuario.id_usuario,
            token_hash: hashToken(token),
            expira_em: new Date(agora.getTime() + 60 * 60 * 1000),
          },
        })
      })

      const link = new URL("/redefinir-senha", baseUrl)
      link.searchParams.set("token", token)
      const nome = usuario.nome.split(" ")[0]

      const envio = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: remetente,
          to: [email],
          subject: "Redefinição de senha - Lá da Vendinha",
          text: `Olá, ${nome}. Use este link para redefinir sua senha: ${link.toString()}. O link expira em 1 hora. Se você não solicitou, ignore esta mensagem.`,
          html: `<p>Olá, ${escaparHtml(nome)}.</p><p>Use o link abaixo para redefinir sua senha. Ele expira em 1 hora.</p><p><a href="${escaparHtml(link.toString())}">Redefinir minha senha</a></p><p>Se você não solicitou esta alteração, ignore esta mensagem.</p>`,
        }),
      })

      if (!envio.ok) {
        console.error("ERRO AO ENVIAR EMAIL DE RECUPERAÇÃO:", envio.status)
      }
    }

    return NextResponse.json({
      message: "Se o e-mail estiver cadastrado, enviaremos um link de redefinição válido por 1 hora.",
    })
  } catch (error) {
    console.error("ERRO AO SOLICITAR RECUPERAÇÃO DE SENHA:", error)
    return NextResponse.json({ error: "Erro ao solicitar recuperação de senha." }, { status: 500 })
  }
}
