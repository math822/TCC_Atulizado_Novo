"use client"

import { useEffect } from "react"
import Link from "next/link"

export default function ErrorPagina({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("ERRO NA PÁGINA:", error)
  }, [error])

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-4 text-slate-950 dark:bg-slate-950 dark:text-white">
      <div className="ui-card w-full max-w-lg p-10 text-center">
        <div className="text-6xl">😵</div>

        <h1 className="mt-6 text-3xl font-black">Algo deu errado</h1>

        <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-300">
          Não foi possível carregar esta página. Tente de novo — se o problema continuar,
          volte para o início.
        </p>

        {error.digest && (
          <p className="mt-4 text-xs text-slate-400 dark:text-slate-500">
            Código do erro: {error.digest}
          </p>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="ui-button ui-button-primary"
          >
            Tentar novamente
          </button>

          <Link
            href="/"
            className="ui-button ui-button-secondary"
          >
            Ir para o início
          </Link>
        </div>
      </div>
    </main>
  )
}
