"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, ArrowRight } from "lucide-react"
import Navbar from "../../components/Navbar"
import Footer from "../../components/Footer"

const imagens: Record<string, string> = {
  Artesanato: "/categorias/artesanato-futuro.png",
  Beleza: "/categorias/beleza-futuro.png",
  Alimentação: "/categorias/alimentacao-futuro.png",
  Informática: "/categorias/informatica-futuro.png",
  Moda: "/categorias/moda-futuro.png",
  Serviços: "/categorias/servicos-futuro.png",
}

export default function CategoriasConteudo({ initialCategorias = [] }: { initialCategorias?: any[] }) {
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
    <main className="min-h-screen text-slate-950 transition-colors dark:text-white">
      <Navbar />

      <section className="relative overflow-hidden border-b border-cyan-900/10 px-4 py-12 dark:border-cyan-300/10 sm:px-6 sm:py-16">
        <div className="future-grid pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-orange-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="relative mx-auto max-w-7xl">
          <Link
            href="/"
            className="ui-button ui-button-secondary"
          >
            <ArrowLeft size={18} aria-hidden="true" />
            Voltar para o início
          </Link>
          <span className="section-label mt-8 flex w-fit">Encontre por atividade</span>
          <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">Categorias</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-600 dark:text-slate-300 sm:text-xl">
            Imagens claras e opções organizadas para você chegar rapidamente ao negócio certo.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        {carregando && (
          <div
            role="status"
            aria-label="Carregando categorias"
            className="ui-card flex items-center justify-center gap-3 rounded-3xl py-10 text-center text-lg font-black text-orange-700 dark:text-orange-300"
          >
            <span className="ui-spinner" aria-hidden="true" />
            Carregando categorias...
          </div>
        )}

        {!carregando && erro && (
          <div role="alert" className="ui-card rounded-3xl py-12 text-center">
            <h2 className="text-2xl font-black text-red-700 dark:text-red-300">Não foi possível carregar as categorias.</h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300">Verifique sua conexão e tente novamente.</p>
            <button
              type="button"
              onClick={() => setRecarregar((valor) => valor + 1)}
              className="ui-button ui-button-accent mt-6"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {!carregando && !erro && categorias.length === 0 && (
          <div className="ui-card rounded-3xl py-12 text-center text-slate-600 dark:text-slate-300">
            Nenhuma categoria disponível no momento.
          </div>
        )}

        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {categorias.map((categoria) => (
            <Link
              key={categoria.id_categoria}
              href={`/categorias/${encodeURIComponent(categoria.nome)}`}
              className="ui-card ui-card-interactive group block overflow-hidden"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-slate-800">
                <Image
                  src={imagens[categoria.nome] || "/categorias/alimentacao-futuro.png"}
                  alt={`Categoria ${categoria.nome}`}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 rounded-2xl border border-white/30 bg-white/90 px-3 py-2 text-3xl shadow-xl backdrop-blur dark:bg-slate-950/85">
                  {categoria.icone || "🏪"}
                </div>
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-2xl font-black text-slate-950 group-hover:text-orange-700 dark:text-white dark:group-hover:text-orange-300">
                    {categoria.nome}
                  </h2>
                  <ArrowRight size={24} aria-hidden="true" className="text-cyan-700 transition-transform group-hover:translate-x-1 dark:text-cyan-300" />
                </div>
                <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  {categoria.descricao || "Veja os negócios disponíveis nesta categoria."}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <Footer />
    </main>
  )
}
