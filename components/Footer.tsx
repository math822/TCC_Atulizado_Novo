"use client"

import Link from "next/link"
import Image from "next/image"
import { ArrowRight, ArrowUp, Download, Mail } from "lucide-react"
import { useEffect, useState } from "react"

export default function Footer() {
  const [emApp, setEmApp] = useState(false)

  // Dentro do app Android o instalador não faz sentido: a casca já É o app e abre este
  // mesmo site. Em URL remota a ponte do Capacitor só existe se o WebView injetou o bridge,
  // então androidBridge entra como segunda evidência do shell nativo.
  useEffect(() => {
    const janela = window as {
      Capacitor?: { isNativePlatform?: () => boolean }
      androidBridge?: unknown
    }
    if (janela.Capacitor?.isNativePlatform?.() || janela.androidBridge) setEmApp(true)
  }, [])

  function voltarAoTopo() {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const grupos = [
    {
      titulo: "Encontrar",
      links: [
        ["Categorias", "/categorias"],
        ["Negócios", "/negocio"],
      ],
    },
    {
      titulo: "Participar",
      links: [
        ["Criar conta", "/cadastro"],
        ["Entrar", "/login"],
        ["Sobre o projeto", "/sobre"],
      ],
    },
    {
      titulo: "Para empreendedores",
      links: [
        ["Criar conta de empreendedor", "/cadastro?tipo=empreendedor"],
        ["Cadastrar negócio", "/cadastrar-negocio"],
      ],
    },
  ]

  return (
    <footer className="mt-16 border-t border-cyan-900/10 bg-slate-950 text-white dark:border-cyan-300/10">
      <div className="relative overflow-hidden">
        <div className="future-grid pointer-events-none absolute inset-0 opacity-40" />
        <div className="pointer-events-none absolute -left-24 top-0 h-80 w-80 rounded-full bg-orange-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-cyan-500/15 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid gap-10 border-b border-white/10 pb-12 lg:grid-cols-[1.25fr_1fr]">
            <div>
              <Link href="/" className="inline-flex items-center gap-3 rounded-2xl" aria-label="Lá da Vendinha — página inicial">
                <Image src="/marca.png" alt="" width={48} height={48} className="h-12 w-12 rounded-2xl object-cover shadow-lg shadow-orange-700/20" />
                <span className="text-2xl font-black">Lá da Vendinha</span>
              </Link>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-300">
                Encontre produtos, serviços e empreendedores da sua região em um só lugar.
              </p>
              <a
                href="mailto:contato@ladavendinha.com"
                className="ui-button ui-button-secondary mt-6 border-white/15 bg-white/5 text-cyan-100 shadow-none hover:bg-white/10"
              >
                <Mail size={18} aria-hidden="true" />
                contato@ladavendinha.com
              </a>
            </div>

            <div className="rounded-[28px] border border-white/10 bg-white/5 p-6 backdrop-blur">
              <p className="text-lg font-black">Precisa de ajuda?</p>
              <p className="mt-2 text-base leading-relaxed text-slate-300">
                Use as categorias ou a busca no topo para encontrar o que procura. A plataforma pode ser usada no celular e no computador.
              </p>
              <Link href="/sobre" className="ui-link-action link-underline mt-5 inline-flex min-h-11 items-center gap-2 font-black text-orange-300 hover:text-orange-200">
                Conheça o projeto
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <nav aria-label="Links do rodapé" className="grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-3">
            {grupos.map((grupo) => (
              <div key={grupo.titulo}>
                <h2 className="text-lg font-black text-white">{grupo.titulo}</h2>
                <ul className="mt-4 space-y-3">
                  {grupo.links.map(([texto, href]) => (
                    <li key={href}>
                      <Link href={href} className="ui-link-action link-underline inline-flex min-h-10 items-center text-base text-slate-300 transition hover:text-cyan-200">
                        {texto}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          {!emApp && (
          <div className="grid gap-8 border-t border-white/10 py-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
            <div>
              <h2 className="text-lg font-black text-white">App para celular</h2>
              <p className="mt-2 max-w-xl text-base leading-relaxed text-slate-300">
                Baixe o Lá da Vendinha no seu Android e tenha a plataforma sempre na tela inicial.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a
                  href="/LaDaVendinha.apk"
                  download
                  className="ui-button ui-button-primary"
                >
                  <Download size={18} aria-hidden="true" />
                  Baixar para Android
                </a>
                <span className="text-sm text-slate-400">Arquivo .apk · somente para celular Android</span>
                <a href="/LaDaVendinha.apk.sha256" download className="ui-link-action link-underline text-sm text-cyan-200 hover:text-cyan-100">
                  Verificar SHA-256
                </a>
              </div>
            </div>

            <div className="rounded-[28px] border border-white/10 bg-white/5 p-6 backdrop-blur">
              <p className="text-base font-black text-white">Como instalar</p>
              <ol className="mt-3 space-y-3 text-base leading-relaxed text-slate-300 marker:font-black marker:text-orange-300">
                <li>Toque em <span className="font-bold text-orange-300">Baixar para Android</span> no celular.</li>
                <li>Abra o arquivo baixado e autorize <span className="font-bold text-orange-300">instalar apps desconhecidos</span> quando o Android pedir. Instale somente arquivos de fonte confiável.</li>
                <li>Pronto: o app abre a plataforma. Também é possível usar pelo navegador, sem instalar.</li>
              </ol>
            </div>
          </div>
          )}

          <div className="flex flex-col gap-4 border-t border-white/10 pt-7 text-base text-slate-400 lg:flex-row lg:items-center lg:justify-between">
            <p>© 2026 Lá da Vendinha.</p>
            <nav aria-label="Links legais" className="flex flex-wrap gap-x-6 gap-y-3">
              <Link href="/politica-privacidade" className="ui-link-action link-underline inline-flex min-h-10 items-center transition hover:text-cyan-200">
                Política de Privacidade
              </Link>
              <Link href="/termos" className="ui-link-action link-underline inline-flex min-h-10 items-center transition hover:text-cyan-200">
                Termos de Uso
              </Link>
            </nav>
            <p>Projeto educacional desenvolvido no SENAI.</p>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={voltarAoTopo}
        className="ui-icon-button fixed bottom-5 right-5 z-50 border-orange-400/30 bg-gradient-to-br from-orange-700 to-orange-900 text-white shadow-brand-glow hover:from-orange-800 hover:to-orange-950 sm:bottom-6 sm:right-6"
        aria-label="Voltar ao topo"
        title="Voltar ao topo"
      >
        <ArrowUp size={20} aria-hidden="true" />
      </button>
    </footer>
  )
}
