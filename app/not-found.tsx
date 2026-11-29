import Link from "next/link"

export default function NaoEncontrada() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-4 text-slate-950 dark:bg-slate-950 dark:text-white">
      <div className="ui-card w-full max-w-lg p-10 text-center">
        <div className="text-6xl">🧭</div>

        <p className="mt-6 text-6xl font-black text-orange-600">404</p>

        <h1 className="mt-2 text-2xl font-black">Página não encontrada</h1>

        <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-300">
          O endereço que você abriu não existe ou o negócio saiu do ar.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="ui-button ui-button-primary"
          >
            Ir para o início
          </Link>

          <Link
            href="/negocio"
            className="ui-button ui-button-secondary"
          >
            Ver negócios
          </Link>
        </div>
      </div>
    </main>
  )
}
