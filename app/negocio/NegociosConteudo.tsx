"use client"

import Link from "next/link"
import Image from "next/image"
import { ArrowRight, Heart, MapPin, Plus, Star } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import toast from "react-hot-toast"

import Navbar from "../../components/Navbar"
import Footer from "../../components/Footer"

export default function NegociosConteudo({
  initialNegocios = [],
  initialTemMais = false,
}: {
  initialNegocios?: any[]
  initialTemMais?: boolean
}) {
  const [negocios, setNegocios] = useState<any[]>(initialNegocios)
  const [favoritos, setFavoritos] = useState<string[]>([])
  const [carregando, setCarregando] = useState(false)
  const [carregandoMais, setCarregandoMais] = useState(false)
  const [erro, setErro] = useState(false)
  const [erroMais, setErroMais] = useState(false)
  const [pagina, setPagina] = useState(1)
  const [temMais, setTemMais] = useState(initialTemMais)
  const primeiraCarga = useRef(true)

  const POR_PAGINA = 9

  useEffect(() => {
    if (!primeiraCarga.current || initialNegocios.length === 0) {
      buscarNegocios(1)
    }
    primeiraCarga.current = false
    buscarFavoritos()
  }, [])

  async function buscarNegocios(numeroPagina: number) {
    if (numeroPagina === 1) {
      setCarregando(true)
      setErro(false)
    } else {
      setCarregandoMais(true)
      setErroMais(false)
    }

    try {
      const resposta = await fetch(
        `/api/negocios?limite=${POR_PAGINA}&pagina=${numeroPagina}`
      )
      if (!resposta.ok) throw new Error("Falha ao carregar negócios")
      const dados = await resposta.json()
      if (!Array.isArray(dados)) throw new Error("Resposta inválida")

      setNegocios((anterior) =>
        numeroPagina === 1 ? dados : [...anterior, ...dados]
      )
      setPagina(numeroPagina)
      setTemMais(dados.length === POR_PAGINA)
    } catch (error) {
      console.error("Erro ao buscar negócios", error)
      if (numeroPagina === 1) {
        setNegocios([])
        setErro(true)
      } else {
        setErroMais(true)
      }
    } finally {
      setCarregando(false)
      setCarregandoMais(false)
    }
  }

  async function buscarFavoritos() {
    const usuarioStorage = localStorage.getItem("usuario")

    if (!usuarioStorage) return

    const usuario = JSON.parse(usuarioStorage)

    try {
      const resposta = await fetch(
        `/api/favoritos?id_usuario=${usuario.id_usuario}`
      )

      const dados = await resposta.json()

      if (resposta.ok) {
        setFavoritos(
          dados.map((favorito: any) => favorito.id_negocio)
        )
      }
    } catch (error) {
      console.log("Erro ao buscar favoritos", error)
    }
  }

  async function toggleFavorito(id_negocio: string) {
    const usuarioStorage = localStorage.getItem("usuario")

    if (!usuarioStorage) {
      window.location.href = "/login?redirect=/negocio"
      return
    }

    const usuario = JSON.parse(usuarioStorage)

    try {
      const resposta = await fetch("/api/favoritos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          id_usuario: usuario.id_usuario,
          id_negocio
        })
      })

      const dados = await resposta.json()

      if (!resposta.ok) {
        toast.error(dados.error || "Erro ao favoritar")
        return
      }

      if (dados.favoritado) {
        setFavoritos((anterior) => [
          ...anterior,
          id_negocio
        ])

        toast.success("Adicionado aos favoritos ❤️")
      } else {
        setFavoritos((anterior) =>
          anterior.filter((id) => id !== id_negocio)
        )

        toast.success("Removido dos favoritos")
      }
    } catch (error) {
      toast.error("Erro de conexão")
    }
  }

  return (
    <main className="text-slate-950 dark:text-white min-h-screen">
      <Navbar />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">

        <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="section-label">Marketplace local</span>

            <h1 className="mt-4 text-3xl font-black tracking-tight text-slate-950 dark:text-white sm:text-5xl">
              Negócios cadastrados
            </h1>
            <p className="mt-3 text-lg text-slate-600 dark:text-slate-300">
              Conheça lojas e profissionais da sua região.
            </p>
          </div>

          <Link
            href="/cadastro?redirect=/cadastrar-negocio"
            className="ui-button ui-button-primary"
          >
            <Plus size={18} aria-hidden="true" />
            Cadastrar negócio
          </Link>
        </div>

        {carregando && (
          <div role="status" aria-label="Carregando negócios" className="ui-card flex items-center justify-center gap-3 rounded-3xl p-10 text-center">
            <span className="ui-spinner text-orange-700 dark:text-orange-300" aria-hidden="true" />
            <p className="font-black text-orange-700 dark:text-orange-300">
              Carregando negócios...
            </p>
          </div>
        )}

        {!carregando && erro && (
          <div role="alert" className="ui-card rounded-3xl p-10 text-center">
            <h3 className="text-3xl font-black text-red-700 dark:text-red-300">
              Não foi possível carregar os negócios
            </h3>
            <p className="mt-3 text-slate-500 dark:text-slate-300">
              Verifique sua conexão e tente novamente.
            </p>
            <button
              type="button"
              onClick={() => buscarNegocios(1)}
              className="ui-button ui-button-accent mt-6"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {!carregando && !erro && negocios.length === 0 && (
          <div className="ui-card rounded-3xl p-10 text-center">
            <h3 className="text-3xl font-black text-orange-700 dark:text-orange-300">
              Nenhum negócio cadastrado ainda
            </h3>

            <p className="mt-3 text-slate-500 dark:text-slate-300">
              Seja o primeiro empreendedor da plataforma.
            </p>

            <Link
              href="/cadastro?redirect=/cadastrar-negocio"
              className="ui-button ui-button-primary mt-6"
            >
              <Plus size={18} aria-hidden="true" />
              Cadastrar meu negócio
            </Link>
          </div>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {negocios.map((negocio) => (
            <div
              key={negocio.id_negocio}
              className="ui-card relative flex h-full flex-col overflow-hidden"
            >

              <div className="relative aspect-[16/10] overflow-hidden">
                {negocio.fotos?.length > 0 ? (
                  <Image
                    src={negocio.fotos[0].url}
                    alt={negocio.nome}
                    fill
                    unoptimized={negocio.fotos[0].url.startsWith("/api/imagem-negocio")}
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    onError={(event) => {
                      event.currentTarget.onerror = null
                      event.currentTarget.src = "/categorias/alimentacao-futuro.png"
                    }}
                    className="object-cover"
                  />
                ) : (
                  <div className="h-full bg-gradient-to-br from-orange-300 to-orange-500 flex items-center justify-center text-8xl">
                    🏪
                  </div>
                )}

                <button
                  type="button"
                  onClick={() =>
                    toggleFavorito(negocio.id_negocio)
                  }
                  aria-label={favoritos.includes(negocio.id_negocio) ? `Remover ${negocio.nome} dos favoritos` : `Adicionar ${negocio.nome} aos favoritos`}
                  aria-pressed={favoritos.includes(negocio.id_negocio)}
                  className={`ui-icon-button ui-favorite absolute right-4 top-4 h-12 w-12 border-white/40 bg-white/95 shadow-lg backdrop-blur ${
                    favoritos.includes(negocio.id_negocio)
                      ? "is-active text-red-600"
                      : "text-slate-400"
                  }`}
                >
                  <Heart
                    size={24}
                    aria-hidden="true"
                    fill={favoritos.includes(negocio.id_negocio) ? "currentColor" : "none"}
                    className={favoritos.includes(negocio.id_negocio) ? "text-red-600" : "text-slate-400"}
                  />
                </button>

                <div className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-2xl bg-white/95 px-4 py-2 font-black text-orange-700 dark:text-orange-300 shadow-lg">
                  <Star size={16} fill="currentColor" aria-hidden="true" />
                  {negocio.media_avaliacao || "0.0"}
                </div>
              </div>

              <div className="flex flex-1 flex-col p-6">

                <h3 className="text-2xl font-black text-gray-900 dark:text-white">
                  {negocio.nome}
                </h3>

                <p className="text-orange-700 dark:text-orange-300 font-semibold mt-2">
                  {negocio.categoria?.nome || "Negócio local"} • {negocio.status || "ativo"}
                </p>

                <p className="text-gray-500 dark:text-gray-300 mt-4 line-clamp-3">
                  {negocio.descricao || "Negócio local cadastrado na plataforma."}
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

        {temMais && (
          <div className="mt-10 text-center">
            {erroMais && (
              <p role="alert" className="mb-4 font-bold text-red-700 dark:text-red-300">
                Não foi possível carregar mais negócios.
              </p>
            )}
            <button
              type="button"
              onClick={() => buscarNegocios(pagina + 1)}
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

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="rounded-[36px] bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950 px-6 py-12 text-center text-white shadow-2xl sm:p-14">
          <h2 className="text-3xl font-black sm:text-5xl">
            Divulgue seu negócio hoje mesmo
          </h2>

          <p className="mt-6 text-xl text-orange-100">
            Entre para a plataforma de negócios locais da região.
          </p>

          <Link
            href="/cadastro?redirect=/cadastrar-negocio"
            className="ui-button ui-button-secondary ui-button-lg ui-link-action mt-10"
          >
            Cadastrar meu negócio
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  )
}