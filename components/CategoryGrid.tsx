"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight, RotateCw } from "lucide-react"
import Reveal from "./Reveal"

const imagens: Record<string, string> = {
  Artesanato: "/categorias/artesanato-futuro.png",
  Beleza: "/categorias/beleza-futuro.png",
  Alimentação: "/categorias/alimentacao-futuro.png",
  Informática: "/categorias/informatica-futuro.png",
  Moda: "/categorias/moda-futuro.png",
  Serviços: "/categorias/servicos-futuro.png",
}

export default function CategoryGrid({ initialCategorias = [] }: { initialCategorias?: any[] }) {
  const [categorias, setCategorias] = useState<any[]>(initialCategorias)
  const [carregando, setCarregando] = useState(initialCategorias.length === 0)
  const [erro, setErro] = useState(false)
  const [recarregar, setRecarregar] = useState(0)
  const primeiraCarga = useRef(true)

  useEffect(() => {
    if (primeiraCarga.current && initialCategorias.length > 0) {
      primeiraCarga.current = false
      return
    }
    primeiraCarga.current = false
    async function carregar() {
      setCarregando(true)
      setErro(false)
      try {
        const resposta = await fetch("/api/categorias")
        if (!resposta.ok) throw new Error("Falha ao carregar categorias")
        const dados = await resposta.json()
        if (!Array.isArray(dados)) throw new Error("Resposta inválida")
        setCategorias(dados)
      } catch (error) {
        console.error("Erro ao carregar categorias", error)
        setCategorias([])
        setErro(true)
      }
      setCarregando(false)
    }
    carregar()
  }, [recarregar, initialCategorias])

  return (
    <section id="categorias" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="section-label">Explore com facilidade</span>
          <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 dark:text-white sm:text-4xl">
            O que você está procurando?
          </h2>
          <p className="mt-3 max-w-2xl text-lg text-slate-600 dark:text-slate-300">
            Escolha uma categoria para encontrar negócios e profissionais da sua região.
          </p>
        </div>
        <Link
          href="/categorias"
          className="ui-button ui-button-secondary ui-button-lg"
        >
          Ver todas as categorias
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>

      {carregando && (
        <div role="status" aria-label="Carregando categorias" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="future-card overflow-hidden rounded-[28px]">
              <div className="ui-skeleton aspect-[16/10]" />
              <div className="space-y-3 p-6">
                <div className="ui-skeleton h-6 w-2/3 rounded-full" />
                <div className="ui-skeleton h-4 w-full rounded-full" />
                <div className="ui-skeleton h-4 w-4/5 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!carregando && erro && (
        <div role="alert" className="future-surface rounded-3xl py-10 text-center">
          <p className="text-xl font-black text-red-700 dark:text-red-300">Não foi possível carregar as categorias.</p>
          <button
            type="button"
            onClick={() => setRecarregar((valor) => valor + 1)}
            className="ui-button ui-button-accent mt-5"
          >
            <RotateCw size={17} aria-hidden="true" />
            Tentar novamente
          </button>
        </div>
      )}

      {!carregando && !erro && categorias.length === 0 && (
        <div className="future-surface rounded-3xl py-10 text-center text-slate-600 dark:text-slate-300">
          Nenhuma categoria disponível no momento.
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categorias.map((categoria, i) => (
          <Reveal key={categoria.id_categoria} delay={i * 60} variant="scale">
            <Link
              href={`/categorias/${encodeURIComponent(categoria.nome)}`}
              className="ui-card ui-card-interactive group block h-full overflow-hidden rounded-[28px]"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-slate-800">
                <Image
                  src={imagens[categoria.nome] || "/categorias/alimentacao-futuro.png"}
                  alt={`Categoria ${categoria.nome}`}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/30 bg-white/90 text-3xl shadow-xl backdrop-blur dark:bg-slate-950/85">
                  {categoria.icone || "🏪"}
                </div>
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-2xl font-black text-slate-950 transition-colors group-hover:text-orange-700 dark:text-white dark:group-hover:text-orange-300">
                    {categoria.nome}
                  </h3>
                  <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700 transition-transform group-hover:translate-x-1 dark:bg-cyan-500/10 dark:text-cyan-300">
                    <ArrowRight size={21} />
                  </span>
                </div>
                <p className="mt-2 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  {categoria.descricao || "Veja os negócios disponíveis nesta categoria."}
                </p>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
