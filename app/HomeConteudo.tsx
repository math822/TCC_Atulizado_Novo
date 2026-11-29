"use client"

import Link from "next/link"
import Image from "next/image"
import { ArrowRight, Heart, MapPin, Plus, RotateCw, Search, Star, Store, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import toast from "react-hot-toast"

import Navbar from "../components/Navbar"
import Hero from "../components/Hero"
import CategoryGrid from "../components/CategoryGrid"
import Footer from "../components/Footer"
import Reveal from "../components/Reveal"

export default function HomeConteudo({
  initialNegocios,
  initialCategorias,
}: {
  initialNegocios: any[]
  initialCategorias: any[]
}) {
  const [negocios, setNegocios] = useState<any[]>(initialNegocios)
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState(false)
  const [busca, setBusca] = useState("")
  const [favoritos, setFavoritos] = useState<string[]>([])
  const primeiraCarga = useRef(true)

  // Geolocalização: cidade detectada do usuário (para "perto de você")
  const [cidadeUsuario, setCidadeUsuario] = useState<string | null>(null)
  const [geoStatus, setGeoStatus] = useState<"ocioso" | "pedindo" | "ok" | "negado" | "erro">("ocioso")

  useEffect(() => {
    const buscaInicial = new URLSearchParams(window.location.search).get("busca")
    if (buscaInicial) setBusca(buscaInicial)
  }, [])

  useEffect(() => {
    const salva = localStorage.getItem("gd_cidade")
    if (salva) {
      setCidadeUsuario(salva)
      setGeoStatus("ok")
    }
  }, [])

  useEffect(() => {
    if (primeiraCarga.current && initialNegocios.length > 0) {
      primeiraCarga.current = false
      buscarFavoritos()
      return
    }
    primeiraCarga.current = false
    buscarNegocios()
    buscarFavoritos()
  }, [busca, cidadeUsuario])

  async function buscarNegocios() {
    setCarregando(true)
    setErro(false)

    try {
      if (busca.trim()) {
        const resposta = await fetch(
          `/api/negocios?busca=${encodeURIComponent(busca)}&ordenar=avaliacao`
        )
        if (!resposta.ok) throw new Error("Falha ao buscar negócios")
        const dados = await resposta.json()
        if (!Array.isArray(dados)) throw new Error("Resposta inválida")
        setNegocios(dados)
        return
      }

      const geralResposta = await fetch(
        `/api/negocios?ordenar=avaliacao&destaques=true`
      )
      if (!geralResposta.ok) throw new Error("Falha ao buscar negócios")
      const geral = await geralResposta.json()
      if (!Array.isArray(geral)) throw new Error("Resposta inválida")

      if (!cidadeUsuario) {
        setNegocios(geral)
        return
      }

      const regiaoResposta = await fetch(
        `/api/negocios?ordenar=avaliacao&destaques=true&cidade=${encodeURIComponent(cidadeUsuario)}`
      )
      if (!regiaoResposta.ok) {
        setNegocios(geral)
        return
      }
      const regiao = await regiaoResposta.json()
      setNegocios(Array.isArray(regiao) ? mesclarPorCategoria(regiao, geral) : geral)
    } catch (error) {
      console.error("Erro ao buscar negócios", error)
      setNegocios([])
      setErro(true)
    } finally {
      setCarregando(false)
    }
  }

  // Junta lista priorizada + lista de backup garantindo 1 por categoria
  function mesclarPorCategoria(prioritaria: any[], backup: any[]) {
    const vistos = new Set<string>()
    const resultado: any[] = []

    for (const item of [...prioritaria, ...backup]) {
      const chave = item.id_categoria || item.id_negocio
      if (vistos.has(chave)) continue
      vistos.add(chave)
      resultado.push(item)
    }

    return resultado
  }

  function ativarLocalizacao() {
    if (!("geolocation" in navigator)) {
      setGeoStatus("erro")
      toast.error("Seu navegador não suporta localização")
      return
    }

    setGeoStatus("pedindo")

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords
          const r = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=pt`
          )
          const dados = await r.json()
          const cidade = dados.city || dados.locality || dados.principalSubdivision

          if (cidade) {
            setCidadeUsuario(cidade)
            localStorage.setItem("gd_cidade", cidade)
            setGeoStatus("ok")
            toast.success(`Mostrando negócios de ${cidade}`)
          } else {
            setGeoStatus("erro")
            toast.error("Não foi possível identificar sua cidade")
          }
        } catch {
          setGeoStatus("erro")
          toast.error("Erro ao identificar sua localização")
        }
      },
      () => {
        setGeoStatus("negado")
        toast.error("Permissão de localização negada")
      },
      { timeout: 10000 }
    )
  }

  function limparLocalizacao() {
    setCidadeUsuario(null)
    localStorage.removeItem("gd_cidade")
    setGeoStatus("ocioso")
  }

  async function buscarFavoritos() {
    const salvo = localStorage.getItem("usuario")

    if (!salvo) return

    const usuario = JSON.parse(salvo)

    const resposta = await fetch(
      `/api/favoritos?id_usuario=${usuario.id_usuario}`
    )

    const dados = await resposta.json()

    if (resposta.ok) {
      setFavoritos(dados.map((item: any) => item.id_negocio))
    }
  }

  async function favoritar(id_negocio: string) {
    try {
      const salvo = localStorage.getItem("usuario")

      if (!salvo) {
        window.location.href = "/login?redirect=/"
        return
      }

      const usuario = JSON.parse(salvo)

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
        setFavoritos((old) => [...old, id_negocio])
        toast.success("Adicionado aos favoritos ❤️")
      } else {
        setFavoritos((old) => old.filter((id) => id !== id_negocio))
        toast.success("Removido dos favoritos")
      }
    } catch (error) {
      toast.error("Erro de conexão")
    }
  }

  return (
    <main className="min-h-screen text-slate-950 transition-colors dark:text-white">
      <Navbar busca={busca} setBusca={setBusca} />

      <Hero busca={busca} setBusca={setBusca} />

      <CategoryGrid initialCategorias={initialCategorias} />

      <section id="negocios" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">

        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="section-label">Negócios em destaque</span>
            <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 dark:text-white sm:text-4xl">
              Conheça negócios da região
            </h2>

            <p className="mt-3 max-w-2xl text-lg text-slate-600 dark:text-slate-300">
              Um negócio de cada categoria, ordenado pelas avaliações disponíveis.
            </p>

            {/* Controle de localização */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {geoStatus === "ok" && cidadeUsuario ? (
                <div className="ui-chip gap-2 py-1.5 pr-1.5 text-cyan-800 dark:text-cyan-200">
                  <MapPin size={16} aria-hidden="true" />
                  Cidade usada na busca: {cidadeUsuario}
                  <button
                    type="button"
                    onClick={limparLocalizacao}
                    aria-label="Limpar cidade usada na busca"
                    className="ui-icon-button ui-icon-button-sm ml-1 h-7 w-7 rounded-full border-transparent bg-transparent shadow-none"
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={ativarLocalizacao}
                  disabled={geoStatus === "pedindo"}
                  className="ui-button ui-button-secondary ui-button-sm"
                >
                  {geoStatus === "pedindo" ? <span className="ui-spinner" /> : <MapPin size={16} aria-hidden="true" />}
                  {geoStatus === "pedindo" ? "Localizando..." : "Usar minha localização"}
                </button>
              )}
            </div>
            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Usamos sua cidade apenas para priorizar os resultados. Se você negar a permissão, a busca continua disponível.
            </p>
          </div>

          <Link
            href="/cadastro?redirect=/cadastrar-negocio"
            className="ui-button ui-button-primary hidden md:inline-flex"
          >
            <Plus size={18} aria-hidden="true" />
            Cadastrar negócio
          </Link>
        </div>

        {carregando && (
          <div role="status" aria-label="Carregando negócios" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div key={item} className="future-card overflow-hidden rounded-[30px]">
                <div className="ui-skeleton aspect-[16/10]" />
                <div className="space-y-4 p-6">
                  <div className="ui-skeleton h-6 w-24 rounded-full" />
                  <div className="ui-skeleton h-6 w-3/4 rounded-full" />
                  <div className="ui-skeleton h-4 w-full rounded-full" />
                  <div className="ui-skeleton h-12 w-full rounded-2xl" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!carregando && erro && (
          <div role="alert" className="future-surface rounded-[28px] p-10 text-center">
            <h3 className="text-3xl font-black text-red-700 dark:text-red-300">
              Não foi possível carregar os negócios
            </h3>
            <p className="mt-3 text-slate-600 dark:text-slate-300">
              Verifique sua conexão e tente novamente.
            </p>
            <button
              type="button"
              onClick={buscarNegocios}
              className="ui-button ui-button-accent mt-6"
            >
              <RotateCw size={17} aria-hidden="true" />
              Tentar novamente
            </button>
          </div>
        )}

        {!carregando && !erro && negocios.length === 0 && (
          <div className="future-surface rounded-[28px] p-10 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-300">
              <Search size={28} aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-3xl font-black text-orange-600 dark:text-orange-300">
              Nenhum negócio encontrado
            </h3>
            <p className="mt-3 text-slate-600 dark:text-slate-300">
              Tente buscar outro nome, bairro, cidade ou categoria.
            </p>
          </div>
        )}

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {negocios.map((negocio, i) => (
            <Reveal key={negocio.id_negocio} delay={i * 60} variant="scale">
            <div
              className="future-card flex h-full flex-col overflow-hidden rounded-[30px]"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-orange-100 to-cyan-100 dark:from-slate-800 dark:to-slate-700 flex items-center justify-center">
                {negocio.fotos?.length > 0 ? (
                  <Image
                    src={negocio.fotos[0].url}
                    alt={negocio.nome}
                    fill
                    unoptimized={negocio.fotos[0].url.startsWith("/api/imagem-negocio")}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    onError={(event) => {
                      event.currentTarget.onerror = null
                      event.currentTarget.src = "/categorias/alimentacao-futuro.png"
                    }}
                    className="object-cover transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-orange-300 to-orange-500 flex items-center justify-center text-7xl">
                    🏪
                  </div>
                )}

                <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/25 to-transparent" />

                <button
                  type="button"
                  onClick={() => favoritar(negocio.id_negocio)}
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
                  />
                </button>

                <div className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 text-sm font-black text-orange-700 shadow-lg backdrop-blur">
                  <Star size={15} fill="currentColor" aria-hidden="true" />
                  {negocio.media_avaliacao || "0.0"}
                </div>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <span className="ui-chip w-fit bg-cyan-50 text-cyan-800 dark:bg-cyan-950/30 dark:text-cyan-200">
                  {negocio.categoria?.nome || "Negócio local"}
                </span>

                <h3 className="text-xl font-black text-gray-900 dark:text-white line-clamp-1 mt-3">
                  {negocio.nome}
                </h3>

                <p className="mt-2 line-clamp-2 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  {negocio.descricao || "Conheça este negócio local da sua região."}
                </p>

                {negocio.endereco && (
                  <p className="mt-3 flex items-center gap-1.5 text-base text-slate-600 dark:text-slate-300">
                    <MapPin size={16} className="flex-none text-cyan-700 dark:text-cyan-300" aria-hidden="true" />
                    {negocio.endereco.bairro}, {negocio.endereco.cidade}
                  </p>
                )}

                <div className="mt-auto pt-6">
                  <Link
                    href={`/negocio/${negocio.id_negocio}`}
                    className="ui-button ui-button-primary ui-button-block ui-link-action"
                  >
                    Ver negócio
                    <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Seção de benefícios */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <span className="section-label">Feito para a comunidade</span>
          <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 dark:text-white sm:text-4xl">
            Simples para usar. Bom para a comunidade.
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-lg text-slate-600 dark:text-slate-300">
            Conectamos você aos melhores negócios da sua região de forma simples
            e rápida.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icone: Search,
              titulo: "Descoberta fácil",
              texto: "Encontre lojas e serviços perto de você em segundos.",
            },
            {
              icone: Star,
              titulo: "Avaliações da comunidade",
              texto: "Consulte notas e comentários publicados pelos usuários.",
            },
            {
              icone: Store,
              titulo: "Comércio local",
              texto: "Valorize empreendedores da sua comunidade.",
            },
            {
              icone: Heart,
              titulo: "Seus favoritos",
              texto: "Salve os negócios que você mais gosta para voltar depois.",
            },
          ].map((b, i) => {
            const Icone = b.icone
            return (
            <Reveal key={b.titulo} delay={i * 90} variant="up">
            <div
              className="future-card h-full rounded-3xl p-7"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-100 to-cyan-100 text-orange-700 shadow-inner dark:from-orange-500/15 dark:to-cyan-500/10 dark:text-orange-300">
                <Icone size={26} aria-hidden="true" />
              </div>
              <h3 className="text-lg font-black text-gray-900 dark:text-white mt-5">
                {b.titulo}
              </h3>
              <p className="mt-2 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {b.texto}
              </p>
            </div>
            </Reveal>
            )
          })}
        </div>
      </section>

      {/* Chamada para cadastro */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <Reveal>
        <div className="animate-gradient relative overflow-hidden rounded-[36px] bg-gradient-to-br from-slate-950 via-cyan-950 to-slate-900 px-6 py-14 text-center shadow-2xl sm:px-8">
          <div className="pointer-events-none absolute -top-16 -right-16 w-64 h-64 bg-white/10 rounded-full blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-16 w-64 h-64 bg-white/10 rounded-full blur-2xl" />
          <h2 className="relative text-3xl md:text-4xl font-black text-white">
            Tem um negócio local?
          </h2>
          <p className="relative text-orange-50 mt-3 text-lg max-w-xl mx-auto">
            Cadastre seu negócio gratuitamente e facilite o contato com clientes da região.
          </p>
          <Link
            href="/cadastro?redirect=/cadastrar-negocio"
            className="ui-button ui-button-lg ui-link-action relative mt-8 bg-white px-9 text-orange-700 shadow-xl hover:bg-orange-50"
          >
            Cadastrar meu negócio
            <ArrowRight size={19} aria-hidden="true" />
          </Link>
        </div>
        </Reveal>
      </section>

      <Footer />
    </main>
  )
}