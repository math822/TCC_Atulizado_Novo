"use client"

import Link from "next/link"
import { useState } from "react"

export default function RecuperarSenhaPage() {
  const [email, setEmail] = useState("")
  const [carregando, setCarregando] = useState(false)
  const [mensagem, setMensagem] = useState("")
  const [erro, setErro] = useState("")

  async function solicitarLink(e: React.FormEvent) {
    e.preventDefault()
    setCarregando(true)
    setMensagem("")
    setErro("")

    try {
      const resposta = await fetch("/api/auth/recuperar-senha", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      })

      const dados = await resposta.json()

      if (resposta.ok) {
        setMensagem(dados.message)
      } else {
        setErro(dados.error || "Erro ao solicitar recuperação de senha.")
      }
    } catch {
      setErro("Erro de conexão. Tente novamente.")
    }

    setCarregando(false)
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-orange-50 via-white to-cyan-50 px-4 py-12 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="ui-card w-full max-w-md rounded-[32px] p-8 sm:p-10">
        <div className="text-5xl" aria-hidden="true">🔑</div>

        <h1 className="mt-5 text-3xl font-black tracking-tight text-slate-950 dark:text-white">
          Recuperar senha
        </h1>

        <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">
          Informe o e-mail da sua conta. Enviaremos um link seguro, válido por 1 hora, para criar uma nova senha.
        </p>

        <form onSubmit={solicitarLink} className="mt-8 space-y-5">
          <div>
            <label htmlFor="email" className="ui-label mb-2">E-mail da conta</label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seuemail@email.com"
              className="ui-input"
            />
          </div>

          {erro && (
            <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700 dark:bg-red-950/40 dark:text-red-300">
              {erro}
            </p>
          )}

          {mensagem && (
            <p role="status" aria-live="polite" className="rounded-2xl bg-green-50 px-4 py-3 text-sm font-bold text-green-700 dark:bg-green-950/40 dark:text-green-300">
              {mensagem}
            </p>
          )}

          <button
            type="submit"
            disabled={carregando}
            className="ui-button ui-button-primary ui-button-lg ui-button-block"
          >
            {carregando && <span className="ui-spinner" aria-hidden="true" />}
            {carregando ? "Enviando..." : "Enviar link de recuperação"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Lembrou a senha?{" "}
          <Link href="/login" className="ui-link-action font-black text-cyan-700 hover:underline dark:text-cyan-300">
            Entrar
          </Link>
        </p>
      </div>
    </main>
  )
}
