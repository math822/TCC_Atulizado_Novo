"use client"

import Link from "next/link"
import { useState } from "react"

export default function RedefinirSenhaForm({ token }: { token: string }) {
  const [novaSenha, setNovaSenha] = useState("")
  const [confirmacao, setConfirmacao] = useState("")
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState("")
  const [concluido, setConcluido] = useState(false)

  async function redefinir(e: React.FormEvent) {
    e.preventDefault()
    setErro("")

    if (novaSenha.length < 8) {
      setErro("A nova senha precisa ter pelo menos 8 caracteres.")
      return
    }

    if (novaSenha !== confirmacao) {
      setErro("As senhas não coincidem.")
      return
    }

    setCarregando(true)

    try {
      const resposta = await fetch("/api/auth/redefinir-senha", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, novaSenha })
      })

      const dados = await resposta.json()

      if (!resposta.ok) {
        setErro(dados.error || "Não foi possível redefinir a senha.")
        return
      }

      setConcluido(true)
    } catch {
      setErro("Erro de conexão. Tente novamente.")
    } finally {
      setCarregando(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-orange-50 via-white to-cyan-50 px-4 py-12 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="ui-card w-full max-w-md rounded-[32px] p-8 sm:p-10">
        <div className="text-5xl" aria-hidden="true">🔐</div>
        <h1 className="mt-5 text-3xl font-black tracking-tight text-slate-950 dark:text-white">Criar nova senha</h1>

        {!token ? (
          <div className="mt-5 space-y-5">
            <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700 dark:bg-red-950/40 dark:text-red-300">
              O link está incompleto. Solicite um novo link de recuperação.
            </p>
            <Link href="/recuperar-senha" className="ui-button ui-button-primary ui-button-block">
              Solicitar novo link
            </Link>
          </div>
        ) : concluido ? (
          <div className="mt-5 space-y-5">
            <p role="status" aria-live="polite" className="rounded-2xl bg-green-50 px-4 py-3 text-sm font-bold text-green-700 dark:bg-green-950/40 dark:text-green-300">
              Senha redefinida com sucesso. Todas as sessões anteriores foram encerradas.
            </p>
            <Link href="/login" className="ui-button ui-button-primary ui-button-block">
              Ir para o login
            </Link>
          </div>
        ) : (
          <>
            <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">Escolha uma senha forte com pelo menos 8 caracteres.</p>
            <form onSubmit={redefinir} className="mt-8 space-y-5">
              <div>
                <label htmlFor="novaSenha" className="ui-label mb-2">Nova senha</label>
                <div className="relative">
                  <input
                    id="novaSenha"
                    type={mostrarSenha ? "text" : "password"}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={novaSenha}
                    onChange={(e) => setNovaSenha(e.target.value)}
                    className="ui-input pr-24"
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarSenha((atual) => !atual)}
                    aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                    aria-pressed={mostrarSenha}
                    className="ui-button ui-button-ghost ui-button-sm absolute right-2 top-1/2 -translate-y-1/2 px-3 text-orange-700 hover:bg-orange-50 hover:text-orange-800 dark:text-orange-300 dark:hover:bg-orange-500/10 dark:hover:text-orange-200"
                  >
                    {mostrarSenha ? "Ocultar" : "Ver"}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="confirmacao" className="ui-label mb-2">Confirmar nova senha</label>
                <input
                  id="confirmacao"
                  type={mostrarSenha ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmacao}
                  onChange={(e) => setConfirmacao(e.target.value)}
                  className="ui-input"
                />
              </div>

              {erro && (
                <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700 dark:bg-red-950/40 dark:text-red-300">
                  {erro}
                </p>
              )}

              <button
                type="submit"
                disabled={carregando}
                className="ui-button ui-button-primary ui-button-lg ui-button-block"
              >
                {carregando && <span className="ui-spinner" aria-hidden="true" />}
                {carregando ? "Salvando..." : "Salvar nova senha"}
              </button>
            </form>
          </>
        )}
      </div>
    </main>
  )
}
