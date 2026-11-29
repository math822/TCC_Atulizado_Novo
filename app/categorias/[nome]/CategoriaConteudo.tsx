"use client"

import { useEffect, useState, use } from "react"
import Link from "next/link"
import { ArrowLeft, ArrowRight, MapPin, Plus, Star } from "lucide-react"
import Navbar from "../../../components/Navbar"
import Footer from "../../../components/Footer"

const imagensCategoria: Record<string, string> = {
  Artesanato: "/categorias/artesanato-futuro.png",
  Beleza: "/categorias/beleza-futuro.png",
  Alimentação: "/categorias/alimentacao-futuro.png",
  Informática: "/categorias/informatica-futuro.png",
  Moda: "/categorias/moda-futuro.png",
  Serviços: "/categorias/servicos-futuro.png",
}

export default function CategoriaPage({
  params,
}: {
  params: Promise<{ nome: string }>
}) {
  const { nome } = use(params)
  const categoria = decodeURIComponent(nome)

  const [negocios, setNegocios] = useState<any[]>([])
  const [categorias, setCategorias] = useState<any[]>([])
  const [busca, setBusca] = useState("")
  const [carregando, setCarregando] = useState(true)
  const [carregandoMais, setCarregandoMais] = useState(false)
  const [erro, setErro] = useState(false)
  const [erroMais, setErroMais] = useState(false)
  const [erroCategorias, setErroCategorias] = useState(false)
  const [pagina, setPagina] = useState(1)
  const [temMais, setTemMais] = useState(false)

  const POR_PAGINA = 9

  async function buscarPagina(numero: number) {
    const anexar = numero > 1
    if (anexar) {
      setCarregandoMais(true)
      setErroMais(false)
    } else {
      setCarregando(true)
      setErro(false)
      setErroCategorias(false)
    }

    try {
      const [resNegocios, resCategorias] = await Promise.all([
        fetch(
          `/api/negocios?categoria=${encodeURIComponent(categoria)}&limite=${POR_PAGINA}&pagina=${numero}`
        ),
        fetch("/api/categorias"),
      ])

      const dadosCategorias = await resCategorias.json().catch(() => [])
      if (resCategorias.ok && Array.isArray(dadosCategorias)) {
        setCategorias(dadosCategorias)
      } else {
        setErroCategorias(true)
      }

      if (!resNegocios.ok) throw new Error("Falha ao carregar negócios")
      const dadosNegocios = await resNegocios.json()
      if (!Array.isArray(dadosNegocios)) throw new Error("Resposta inválida")

      setNegocios((anterior) =>
        anexar ? [...anterior, ...dadosNegocios] : dadosNegocios
      )
      setPagina(numero)
      setTemMais(dadosNegocios.length === POR_PAGINA)
    } catch (error) {
      console.error("Erro ao carregar negócios", error)
      if (anexar) {
        setErroMais(true)
      } else {
        setNegocios([])
        setErro(true)
        if (categorias.length === 0) setErroCategorias(true)
      }
    } finally {
      setCarregando(false)
      setCarregandoMais(false)
    }
  }

  useEffect(() => {
    buscarPagina(1)
  }, [categoria])

  const filtrados = negocios.filter((n) => {
    if (!busca.trim()) return true
    const termo = busca.toLowerCase()
    return (
      n.nome?.toLowerCase().includes(termo) ||
      n.descricao?.toLowerCase().includes(termo)
    )
  })

  const infoCategoria = categorias.find((c) => c.nome === categoria)
  const categoriaInexistente = !carregando && !erro && !erroCategorias && !infoCategoria
  const icone = infoCategoria?.icone || "🏪"

  return (
    <main className="min-h-screen text-slate-950 transition-colors dark:text-white">
      <Navbar busca={busca} setBusca={setBusca} />

      <section className="relative overflow-hidden border-b border-cyan-900/10 px-4 py-10 dark:border-cyan-300/10 sm:px-6 sm:py-16">
        <div className="future-grid pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-orange-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="relative mx-auto max-w-7xl">
          <Link
            href="/"
            className="ui-button ui-button-secondary mb-7 sm:mb-8"
          >
            <ArrowLeft size={18} aria-hidden="true" />
            Voltar para o início
          </Link>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
            <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-[26px] border border-cyan-900/10 bg-white/85 text-5xl shadow-xl backdrop-blur dark:border-cyan-300/10 dark:bg-slate-900/85 sm:h-24 sm:w-24 sm:rounded-[32px] sm:text-6xl">
              {icone}
            </div>
            <div className="min-w-0">
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-black leading-tight break-words">{categoria}</h1>
              <p className="mt-2 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
                {infoCategoria?.descricao || "Negócios desta categoria perto de você."}
              </p>
            </div>
          </div>

          <p className="mt-5 font-bold text-cyan-800 dark:text-cyan-200 sm:mt-6">
            {carregando
              ? "Carregando..."
              : erro
                ? "Não foi possível carregar os negócios."
                : categoriaInexistente
                  ? "Categoria não encontrada."
                  : `${filtrados.length} negócio${filtrados.length === 1 ? "" : "s"} encontrado${filtrados.length === 1 ? "" : "s"}`}
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {erroCategorias && (
          <div role="alert" className="ui-card mb-6 rounded-3xl p-5 text-center">
            <p className="font-bold text-red-700 dark:text-red-300">Não foi possível carregar o menu de categorias.</p>
            <button
              type="button"
              onClick={() => buscarPagina(1)}
              className="ui-button ui-button-accent ui-button-sm mt-3"
            >
              Tentar novamente
            </button>
          </div>
        )}

        <div className="flex flex-nowrap sm:flex-wrap gap-3 mb-8 sm:mb-10 overflow-x-auto sm:overflow-visible pb-3 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-hide">
          {categorias.map((c) => (
            <Link
              key={c.id_categoria}
              href={`/categorias/${encodeURIComponent(c.nome)}`}
              aria-current={c.nome === categoria ? "page" : undefined}
              className={`ui-chip flex-shrink-0 ${c.nome === categoria ? "ui-chip-active" : ""}`}
            >
              {c.icone} {c.nome}
            </Link>
          ))}
        </div>

        {carregando && (
          <div role="status" aria-label="Carregando negócios" className="ui-card flex items-center justify-center gap-3 rounded-3xl p-10 text-center">
            <span className="ui-spinner text-orange-700 dark:text-orange-300" aria-hidden="true" />
            <p className="font-black text-orange-700 dark:text-orange-300">Carregando negócios...</p>
          </div>
        )}

        {!carregando && erro && (
          <div role="alert" className="ui-card rounded-3xl p-12 text-center">
            <h3 className="text-3xl font-black text-red-700 dark:text-red-300">Não foi possível carregar os negócios</h3>
            <p className="mt-3 text-slate-500 dark:text-slate-300">Verifique sua conexão e tente novamente.</p>
            <button
              type="button"
              onClick={() => buscarPagina(1)}
              className="ui-button ui-button-accent mt-6"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {categoriaInexistente && (
          <div className="ui-card rounded-3xl p-12 text-center">
            <h3 className="text-3xl font-black text-red-700 dark:text-red-300">Categoria não encontrada</h3>
            <p className="mt-3 text-slate-500 dark:text-slate-300">Escolha uma das categorias disponíveis.</p>
            <Link
              href="/categorias"
              className="ui-button ui-button-primary mt-6"
            >
              Ver categorias
            </Link>
          </div>
        )}

        {!carregando && !erro && !categoriaInexistente && filtrados.length === 0 && (
          <div className="ui-card rounded-3xl p-12 text-center">
            <div className="mb-4 text-6xl">{icone}</div>
            <h3 className="text-3xl font-black text-orange-700 dark:text-orange-300">
              {busca.trim() ? "Nenhum negócio corresponde à busca" : "Nenhum negócio nesta categoria ainda"}
            </h3>
            <p className="mt-3 text-slate-500 dark:text-slate-300">
              {busca.trim()
                ? "Tente outro nome ou limpe a busca para ver todos os negócios."
                : `Seja o primeiro a cadastrar um negócio em ${categoria}.`}
            </p>
            {!busca.trim() && (
              <Link
                href="/cadastrar-negocio"
                className="ui-button ui-button-primary mt-6"
              >
                <Plus size={18} aria-hidden="true" />
                Cadastrar negócio
              </Link>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5 lg:gap-6">
          {filtrados.map((negocio) => (
            <div
              key={negocio.id_negocio}
              className="ui-card flex h-full flex-col overflow-hidden"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-orange-100 dark:bg-slate-800 flex items-center justify-center">
                {negocio.fotos?.length > 0 ? (
                  <img
                    src={negocio.fotos[0].url}
                    alt={negocio.nome}
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.onerror = null
                      event.currentTarget.src = imagensCategoria[categoria] || "/categorias/alimentacao-futuro.png"
                    }}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-orange-300 to-orange-500 flex items-center justify-center text-7xl">
                    {icone}
                  </div>
                )}
                <div className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-2xl bg-white/95 px-4 py-2 font-black text-orange-700 dark:text-orange-300 shadow-lg">
                  <Star size={16} fill="currentColor" aria-hidden="true" />
                  {negocio.media_avaliacao || "0.0"}
                </div>
              </div>

              <div className="p-5 flex flex-col flex-1">
                <h3 className="text-xl font-black text-gray-900 dark:text-white line-clamp-1">
                  {negocio.nome}
                </h3>
                <p className="text-gray-500 dark:text-gray-300 text-sm mt-3 line-clamp-2">
                  {negocio.descricao || "Conheça este negócio local da sua região."}
                </p>
                {negocio.endereco && (
                  <p className="mt-3 flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400">
                    <MapPin size={16} className="flex-none" aria-hidden="true" />
                    {negocio.endereco.bairro}, {negocio.endereco.cidade}
                  </p>
                )}
                <Link
                  href={`/negocio/${negocio.id_negocio}`}
                  className="ui-button ui-button-primary ui-button-block ui-link-action mt-auto"
                >
                  Ver negócio
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {temMais && !erro && !categoriaInexistente && (
          <div className="mt-10 text-center">
            {erroMais && (
              <p role="alert" className="mb-4 font-bold text-red-700 dark:text-red-300">
                Não foi possível carregar mais negócios.
              </p>
            )}
            <button
              type="button"
              onClick={() => buscarPagina(pagina + 1)}
              disabled={carregandoMais}
              aria-busy={carregandoMais}
              className="ui-button ui-button-secondary"
            >
              {carregandoMais && <span className="ui-spinner" aria-hidden="true" />}
              {carregandoMais ? "Carregando..." : erroMais ? "Tentar novamente" : "Carregar mais negócios"}
            </button>
          </div>
        )}
      </section>

      <Footer />
    </main>
  )
}
