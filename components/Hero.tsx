"use client"

import Image from "next/image"
import { Search } from "lucide-react"
import SearchBar from "./SearchBar"

type Props = {
  busca: string
  setBusca: (valor: string) => void
}

export default function Hero({ busca, setBusca }: Props) {
  return (
    <section className="relative overflow-hidden border-b border-cyan-900/10 dark:border-cyan-300/10">
      <div className="future-grid pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-orange-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 top-24 h-96 w-96 rounded-full bg-cyan-400/20 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.05fr_.95fr] lg:px-8 lg:py-24">
        <div className="animate-fade-up">
          <span className="section-label">● Comércio local, simples e perto</span>

          <h1 className="mt-6 max-w-3xl text-4xl font-black leading-[1.08] tracking-tight text-slate-950 dark:text-white sm:text-5xl lg:text-6xl">
            Tecnologia para encontrar o que você precisa{" "}
            <span className="bg-gradient-to-r from-orange-600 via-orange-500 to-cyan-700 bg-clip-text text-transparent dark:to-cyan-300">
              perto de casa.
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-600 dark:text-slate-300 sm:text-xl">
            Descubra lojas, profissionais e produtos da sua região com uma busca
            fácil, informações claras e avaliações de outros clientes.
          </p>

          <div className="future-surface mt-8 flex max-w-2xl flex-col gap-3 rounded-[26px] p-3 sm:flex-row sm:items-center">
            <SearchBar
              busca={busca}
              setBusca={setBusca}
              id="busca-principal"
              placeholder="O que você procura?"
              className="min-w-0 flex-1"
              inputClassName="ui-input min-h-14 w-full rounded-2xl py-3 pl-12 pr-4 text-lg font-semibold"
            />
            <button
              type="button"
              onClick={() => {
                setBusca(busca)
                document.getElementById("negocios")?.scrollIntoView({ behavior: "smooth" })
              }}
              className="ui-button ui-button-primary ui-button-lg"
            >
              <Search size={19} aria-hidden="true" />
              Buscar agora
            </button>
          </div>

        </div>

        <div className="relative animate-fade-up lg:pl-6">
          <div className="absolute -inset-3 rounded-[42px] bg-gradient-to-br from-orange-500/30 via-transparent to-cyan-500/30 blur-xl" />
          <div className="future-surface relative overflow-hidden rounded-[34px] p-2">
            <Image
              src="/categorias/artesanato-futuro.png"
              alt="Ilustração de peças e materiais de artesanato"
              width={900}
              height={1100}
              priority
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="h-[340px] w-full rounded-[28px] object-cover sm:h-[430px]"
            />
            <div className="absolute inset-x-5 bottom-5 animate-pop rounded-2xl bg-slate-950/75 p-4 text-white backdrop-blur-md">
              <p className="text-lg font-black">Feito por pessoas da sua região</p>
              <p className="mt-1 text-base text-slate-200">Compre local e fortaleça sua comunidade.</p>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}
