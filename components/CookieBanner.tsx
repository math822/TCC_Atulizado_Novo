"use client"

import Link from "next/link"
import { Cookie } from "lucide-react"
import { useEffect, useState } from "react"

const cookieConsentimento = "ladavendinha_consentimento"

export default function CookieBanner() {
  const [visivel, setVisivel] = useState(false)

  useEffect(() => {
    const consentimentoSalvo = document.cookie
      .split(";")
      .some((cookie) => cookie.trim().startsWith(`${cookieConsentimento}=`))

    setVisivel(!consentimentoSalvo)
  }, [])

  function salvarConsentimento(aceito: boolean) {
    const valor = aceito ? "aceito" : "necessarios"
    const seguro = window.location.protocol === "https:" ? "; Secure" : ""

    document.cookie = `${cookieConsentimento}=${valor}; Max-Age=15552000; Path=/; SameSite=Lax${seguro}`
    setVisivel(false)
  }

  if (!visivel) return null

  return (
    <aside
      aria-label="Aviso de cookies"
      aria-live="polite"
      className="ui-card animate-pop fixed bottom-4 left-4 right-4 z-[60] mx-auto max-w-5xl rounded-3xl p-5 text-slate-950 dark:text-white sm:p-6"
    >
      <div className="flex flex-col gap-5 md:flex-row md:items-center">
        <div className="flex flex-1 items-start gap-4">
          <span className="hidden h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-orange-100 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300 sm:flex">
            <Cookie size={24} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-black">Cookies e privacidade</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Usamos cookies necessários para manter sua sessão e garantir o funcionamento da plataforma. Cookies não essenciais só serão utilizados com sua autorização.
            </p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-bold">
              <Link href="/politica-privacidade" className="ui-link-action link-underline text-cyan-700 hover:text-cyan-800 dark:text-cyan-300 dark:hover:text-cyan-200">
                Política de Privacidade
              </Link>
              <Link href="/termos" className="ui-link-action link-underline text-cyan-700 hover:text-cyan-800 dark:text-cyan-300 dark:hover:text-cyan-200">
                Termos de Uso
              </Link>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row md:flex-shrink-0">
          <button
            type="button"
            onClick={() => salvarConsentimento(true)}
            className="ui-button ui-button-primary"
          >
            Aceitar cookies
          </button>
          <button
            type="button"
            onClick={() => salvarConsentimento(false)}
            className="ui-button ui-button-secondary"
          >
            Apenas necessários
          </button>
        </div>
      </div>
    </aside>
  )
}
