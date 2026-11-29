"use client"

import Link from "next/link"
import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { ArrowLeft, Eye, EyeOff } from "lucide-react"
import toast from "react-hot-toast"
import Navbar from "../../components/Navbar"
import { destinoInternoSeguro } from "../lib/redirect"

function LoginForm() {
  const searchParams = useSearchParams()
  const redirect = destinoInternoSeguro(searchParams.get("redirect"))

  const [email, setEmail] = useState("")
  const [senha, setSenha] = useState("")
  const [verSenha, setVerSenha] = useState(false)
  const [carregando, setCarregando] = useState(false)
  const [emApp, setEmApp] = useState(false)

  // Dentro do app Android o OAuth do Google não funciona (a WebView é bloqueada pelo Google
  // e o cookie de sessão nasceria no navegador do sistema), então só oferecemos email e senha.
  useEffect(() => {
    const capacitor = (window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor
    if (capacitor?.isNativePlatform?.()) setEmApp(true)
  }, [])

  async function entrar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setCarregando(true)

    try {
      const resposta = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          senha,
        }),
      })

      const dados = await resposta.json()

      if (!resposta.ok) {
        toast.error(dados.error || "Email ou senha incorretos.")
        setCarregando(false)
        return
      }

      localStorage.setItem("usuario", JSON.stringify(dados.usuario))

      toast.success("Login realizado com sucesso!")

      setTimeout(() => {
        if (redirect) {
          window.location.href = redirect
        } else if (dados.usuario.tipo === "empreendedor") {
          window.location.href = "/dashboard"
        } else {
          window.location.href = "/"
        }
      }, 500)
    } catch {
      toast.error("Erro de conexão com o servidor.")
      setCarregando(false)
    }
  }

  function entrarComGoogle() {
    /*
      Este botão já está preparado para o Google.

      Quando criarmos a rota OAuth:
      /api/auth/google

      basta redirecionar para ela.
    */

    window.location.href = redirect
      ? `/api/auth/google?redirect=${encodeURIComponent(redirect)}`
      : "/api/auth/google"
  }

  return (
    <main className="relative flex min-h-screen flex-col text-slate-950 transition-colors dark:text-white">
      <Navbar />

      <div className="pointer-events-none absolute -left-24 top-24 h-80 w-80 rounded-full bg-orange-400/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-cyan-400/15 blur-3xl" />

      <div className="relative flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">

          {/* CARD DE LOGIN */}
          <div className="future-surface rounded-3xl p-7 sm:p-9">

            {/* TÍTULO */}
            <div className="mb-7 text-center">
              <span className="section-label">● Acesso</span>
              <h1 className="mt-4 text-3xl font-black">Entrar</h1>
              <p className="mt-2 text-slate-600 dark:text-slate-300">
                Acesse sua conta do Lá da Vendinha
              </p>
            </div>

            {/* GOOGLE (só no navegador; no app Android não funciona) */}
            {!emApp && (
              <button
                type="button"
                onClick={entrarComGoogle}
                className="ui-button ui-button-secondary ui-button-block ui-button-lg"
              >
                {/* Ícone Google */}
                <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M21.35 12.23c0-.79-.07-1.55-.22-2.27H12v4.3h5.22a4.47 4.47 0 0 1-1.94 2.93v2.43h3.14c1.84-1.69 2.93-4.18 2.93-7.39Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 21.77c2.63 0 4.84-.87 6.45-2.35l-3.14-2.43c-.87.58-1.98.93-3.31.93-2.54 0-4.69-1.72-5.46-4.03H3.3v2.51A9.74 9.74 0 0 0 12 21.77Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M6.54 13.89A5.86 5.86 0 0 1 6.23 12c0-.66.11-1.3.31-1.89V7.6H3.3A9.76 9.76 0 0 0 2.25 12c0 1.57.38 3.06 1.05 4.4l3.24-2.51Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 6.08c1.43 0 2.71.49 3.72 1.45l2.79-2.79C16.84 3.17 14.63 2.23 12 2.23a9.74 9.74 0 0 0-8.7 5.37l3.24 2.51C7.31 7.8 9.46 6.08 12 6.08Z"
                  />
                </svg>

                Continuar com Google
              </button>
            )}

            {emApp && (
              <p className="rounded-2xl bg-orange-50 px-4 py-3 text-sm font-bold text-orange-700 dark:bg-slate-800 dark:text-orange-300">
                No app entre com email e senha — o login do Google funciona no site pelo navegador.
              </p>
            )}

            {/* DIVISOR */}
            {!emApp && (
              <div className="my-7 flex items-center gap-4">
                <div className="h-px flex-1 bg-cyan-900/10 dark:bg-cyan-300/10" />
                <span className="text-sm font-medium text-slate-600 dark:text-slate-400">ou</span>
                <div className="h-px flex-1 bg-cyan-900/10 dark:bg-cyan-300/10" />
              </div>
            )}

            {/* FORMULÁRIO */}
            <form onSubmit={entrar} className="space-y-5">

              {/* EMAIL */}
              <div>
                <label
                  htmlFor="email"
                  className="ui-label mb-2"
                >
                  Email
                </label>

                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seuemail@email.com"
                  className="ui-input min-h-12 font-medium"
                />
              </div>

              {/* SENHA */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="senha"
                    className="ui-label"
                  >
                    Senha
                  </label>

                  <Link
                    href="/recuperar-senha"
                    className="ui-link-action link-underline text-sm font-bold text-orange-700 hover:text-orange-700"
                  >
                    Esqueci minha senha
                  </Link>
                </div>

                <div className="relative">
                  <input
                    id="senha"
                    type={verSenha ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    placeholder="Digite sua senha"
                    className="ui-input min-h-12 pr-20 font-medium"
                  />

                  <button
                    type="button"
                    onClick={() => setVerSenha(!verSenha)}
                    aria-label={verSenha ? "Ocultar senha" : "Mostrar senha"}
                    aria-pressed={verSenha}
                    className="ui-button ui-button-ghost ui-button-sm absolute right-2 top-1/2 -translate-y-1/2 px-3 text-orange-700 hover:bg-orange-50 hover:text-orange-700 dark:text-orange-300 dark:hover:bg-orange-500/10"
                  >
                    {verSenha ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                    {verSenha ? "Ocultar" : "Ver"}
                  </button>
                </div>
              </div>

              {/* BOTÃO ENTRAR */}
              <button
                type="submit"
                disabled={carregando}
                className="ui-button ui-button-primary ui-button-lg ui-button-block"
              >
                {carregando ? <span className="ui-spinner" aria-hidden="true" /> : null}
                {carregando ? "Entrando..." : "Entrar"}
              </button>
            </form>

            {/* CADASTRO */}
            <div className="mt-7 text-center">
              <span className="text-slate-600 dark:text-slate-300">
                Ainda não tem uma conta?
              </span>

              <Link
                href={redirect ? `/cadastro?redirect=${encodeURIComponent(redirect)}` : "/cadastro"}
                className="ui-link-action link-underline ml-2 font-black text-orange-700 hover:text-orange-700"
              >
                Criar conta
              </Link>
            </div>
          </div>

          {/* VOLTAR */}
          <Link
            href="/"
            className="ui-button ui-button-ghost ui-button-sm mx-auto mt-6 flex text-slate-600 dark:text-slate-300"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Voltar para o início
          </Link>
        </div>
      </div>
    </main>
  )
}

export default function Login() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center text-slate-950 dark:text-white">
          <p className="flex items-center gap-3 font-bold text-slate-600 dark:text-slate-300" role="status" aria-live="polite">
            <span className="ui-spinner text-orange-700" aria-hidden="true" />
            Carregando...
          </p>
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  )
}