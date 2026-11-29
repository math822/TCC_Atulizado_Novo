"use client"

import Link from "next/link"
import { Pencil, Plus, RotateCw, ShoppingBag, Trash2 } from "lucide-react"
import { useEffect, useState } from "react"
import Navbar from "../../components/Navbar"
import Footer from "../../components/Footer"
import { confirmar } from "../../components/Confirmar"
import { moedaBR } from "../lib/formatar"

export default function ProdutosPage() {
  const [usuario, setUsuario] = useState<any>(null)
  const [negocios, setNegocios] = useState<any[]>([])
  const [produtos, setProdutos] = useState<any[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(false)
  const [erroNegocios, setErroNegocios] = useState(false)

  // Formulário de cadastro
  const [idNegocio, setIdNegocio] = useState("")
  const [nome, setNome] = useState("")
  const [descricao, setDescricao] = useState("")
  const [preco, setPreco] = useState("")
  const [status, setStatus] = useState("disponivel")
  const [imagem, setImagem] = useState("")
  const [mensagem, setMensagem] = useState("")

  // Filtros da listagem
  const [filtroNegocio, setFiltroNegocio] = useState("todos")
  const [busca, setBusca] = useState("")

  useEffect(() => {
    const usuarioStorage = localStorage.getItem("usuario")

    if (!usuarioStorage) {
      window.location.href = "/login?redirect=/produtos"
      return
    }

    const usuarioLogado = JSON.parse(usuarioStorage)
    setUsuario(usuarioLogado)
    buscarNegocios(usuarioLogado.id_usuario)
  }, [])

  async function buscarNegocios(id_usuario: string) {
    try {
      const resposta = await fetch("/api/meus-negocios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_usuario })
      })
      if (!resposta.ok) throw new Error("Falha ao carregar negócios")
      const dados = await resposta.json()
      if (!Array.isArray(dados)) throw new Error("Resposta inválida")
      setNegocios(dados)
      if (dados.length > 0) setIdNegocio(dados[0].id_negocio)
    } catch (error) {
      console.error("Erro ao carregar negócios", error)
      setNegocios([])
      setErroNegocios(true)
    } finally {
      await buscarProdutos(id_usuario)
    }
  }

  async function buscarProdutos(id_usuario: string) {
    setCarregando(true)
    setErro(false)
    try {
      const resposta = await fetch(`/api/produtos?id_usuario=${id_usuario}`)
      if (!resposta.ok) throw new Error("Falha ao carregar produtos")
      const dados = await resposta.json()
      if (!Array.isArray(dados)) throw new Error("Resposta inválida")
      setProdutos(dados)
    } catch (error) {
      console.error("Erro ao carregar produtos", error)
      setProdutos([])
      setErro(true)
    }
    setCarregando(false)
  }

  async function cadastrarProduto(e: React.FormEvent) {
    e.preventDefault()
    setMensagem("")

    if (!idNegocio) {
      setMensagem("Escolha um negócio primeiro.")
      return
    }

    const resposta = await fetch("/api/produtos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id_negocio: idNegocio,
        nome,
        descricao,
        preco,
        status,
        imagem: imagem.trim() || null
      })
    })

    const dados = await resposta.json()

    if (resposta.ok) {
      setMensagem("Produto cadastrado com sucesso!")
      setNome("")
      setDescricao("")
      setPreco("")
      setStatus("disponivel")
      setImagem("")
      if (usuario) buscarProdutos(usuario.id_usuario)
    } else {
      setMensagem(dados.error || "Erro ao cadastrar produto.")
    }
  }

  async function apagarProduto(id_produto: string) {
    if (!(await confirmar({ titulo: "Apagar este produto?", texto: "O anúncio sai do ar e não pode ser recuperado.", rotuloConfirmar: "Apagar", perigoso: true }))) return

    const resposta = await fetch(`/api/produtos/${id_produto}`, {
      method: "DELETE"
    })

    if (resposta.ok) {
      setProdutos((old) => old.filter((p) => p.id_produto !== id_produto))
    } else {
      const dados = await resposta.json().catch(() => ({}))
      setMensagem(dados.error || "Erro ao apagar produto.")
    }
  }

  const nomeNegocio = (id: string) =>
    negocios.find((n) => n.id_negocio === id)?.nome || "Negócio"

  const produtosFiltrados = produtos.filter((p) => {
    if (filtroNegocio !== "todos" && p.id_negocio !== filtroNegocio) return false
    if (busca.trim()) {
      const t = busca.toLowerCase()
      return (
        p.nome?.toLowerCase().includes(t) ||
        p.descricao?.toLowerCase().includes(t)
      )
    }
    return true
  })

  return (
    <main className="flex min-h-screen flex-col text-slate-950 dark:text-white">
      <Navbar />

      <div className="flex-1 px-4 py-10 sm:px-6">
        <div className="future-card ui-card mx-auto max-w-5xl overflow-hidden rounded-[40px]">

          <div className="relative overflow-hidden border-b border-cyan-900/10 px-8 py-12 dark:border-cyan-300/10">
            <div className="future-grid pointer-events-none absolute inset-0" />
            <div className="pointer-events-none absolute -right-20 -top-10 h-64 w-64 rounded-full bg-cyan-400/20 blur-3xl" />
            <div className="relative">
              <span className="section-label">● Área do empreendedor</span>
              <h1 className="mt-5 text-5xl font-black tracking-tight">Produtos e serviços</h1>
              <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
                Cadastre, edite e gerencie os produtos que aparecem na página dos seus negócios.
              </p>
            </div>
          </div>

          {carregando ? (
            <div role="status" className="flex items-center justify-center gap-3 p-10 text-center font-bold text-orange-700 dark:text-orange-300">
              <span className="ui-spinner" aria-hidden="true" />
              Carregando produtos...
            </div>
          ) : erroNegocios ? (
            <div role="alert" className="p-10 text-center">
              <h2 className="text-3xl font-black text-red-700 dark:text-red-300">Não foi possível carregar seus negócios</h2>
              <p className="mt-3 text-slate-600 dark:text-slate-300">Verifique sua conexão e tente novamente.</p>
              {usuario && (
                <button
                  type="button"
                  onClick={() => buscarNegocios(usuario.id_usuario)}
                  className="ui-button ui-button-accent mt-6"
                >
                  <RotateCw size={17} aria-hidden="true" />
                  Tentar novamente
                </button>
              )}
            </div>
          ) : negocios.length === 0 ? (
            <div className="p-10 text-center">
              <h2 className="text-3xl font-black text-orange-700 dark:text-orange-300">
                Você ainda não tem negócios cadastrados
              </h2>
              <Link
                href="/cadastrar-negocio"
                className="ui-button ui-button-primary mt-6"
              >
                <Plus size={18} aria-hidden="true" />
                Cadastrar negócio primeiro
              </Link>
            </div>
          ) : (
            <div className="grid gap-10 p-8 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">

              {/* FORMULÁRIO DE CADASTRO */}
              <form onSubmit={cadastrarProduto} className="space-y-5">
                <h2 className="text-2xl font-black">Novo produto</h2>

                <div>
                  <label className="ui-label mb-2" htmlFor="negocio">
                    Negócio
                  </label>
                  <select
                    id="negocio" required value={idNegocio} onChange={(e) => setIdNegocio(e.target.value)} className="ui-select">
                    {negocios.map((negocio) => (
                      <option key={negocio.id_negocio} value={negocio.id_negocio}>
                        {negocio.nome}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="ui-label mb-2" htmlFor="nome-do-produto-servico">
                    Nome do produto/serviço
                  </label>
                  <input
                    id="nome-do-produto-servico"
                    required
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Ex: X-Burguer Especial"
                    className="ui-input"
                  />
                </div>

                <div>
                  <label className="ui-label mb-2" htmlFor="descricao">
                    Descrição
                  </label>
                  <textarea
                    id="descricao"
                    value={descricao}
                    onChange={(e) => setDescricao(e.target.value)}
                    placeholder="Descreva o produto..."
                    className="ui-textarea h-28"
                  />
                </div>

                <div>
                  <label className="ui-label mb-2" htmlFor="imagem-url-span-classname-font-nor">
                    Imagem (URL) <span className="font-normal text-slate-400">— opcional</span>
                  </label>
                  <input
                    id="imagem-url-span-classname-font-nor"
                    type="url"
                    value={imagem}
                    onChange={(e) => setImagem(e.target.value)}
                    placeholder="https://exemplo.com/foto.jpg"
                    className="ui-input"
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="ui-label mb-2" htmlFor="preco">
                      Preço
                    </label>
                    <input
                      id="preco"
                      required
                      type="number"
                      step="0.01"
                      value={preco}
                      onChange={(e) => setPreco(e.target.value)}
                      placeholder="24.90"
                      className="ui-input"
                    />
                  </div>

                  <div>
                    <label className="ui-label mb-2" htmlFor="status">
                      Status
                    </label>
                    <select
                      id="status" value={status} onChange={(e) => setStatus(e.target.value)} className="ui-select">
                      <option value="disponivel">Disponível</option>
                      <option value="indisponivel">Indisponível</option>
                    </select>
                  </div>
                </div>

                <button type="submit" className="ui-button ui-button-primary ui-button-lg ui-button-block">
                  Cadastrar produto
                </button>

                {mensagem && (
                  <p role="status" className="text-center font-bold text-orange-700 dark:text-orange-300">{mensagem}</p>
                )}
              </form>

              {/* LISTAGEM */}
              <div>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-2xl font-black">
                    Meus produtos{" "}
                    <span className="text-base font-bold text-slate-600 dark:text-slate-400">({produtos.length})</span>
                  </h2>
                </div>

                <div className="mb-5 grid gap-3 sm:grid-cols-2">
                  <input
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                    placeholder="Buscar produto..."
                    aria-label="Buscar produto"
                    className="ui-input"
                  />
                  <select
                    value={filtroNegocio}
                    onChange={(e) => setFiltroNegocio(e.target.value)}
                    aria-label="Filtrar produtos por negócio"
                    className="ui-select"
                  >
                    <option value="todos">Todos os negócios</option>
                    {negocios.map((n) => (
                      <option key={n.id_negocio} value={n.id_negocio}>{n.nome}</option>
                    ))}
                  </select>
                </div>

                {carregando ? (
                  <p role="status" className="flex items-center justify-center gap-3 py-10 text-center font-bold text-orange-700 dark:text-orange-300">
                    <span className="ui-spinner" aria-hidden="true" />
                    Carregando produtos...
                  </p>
                ) : erro ? (
                  <div role="alert" className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center dark:border-red-900 dark:bg-red-950/30">
                    <p className="font-bold text-red-700 dark:text-red-300">Não foi possível carregar os produtos.</p>
                    {usuario && (
                      <button
                        type="button"
                        onClick={() => buscarProdutos(usuario.id_usuario)}
                        className="ui-button ui-button-accent ui-button-sm mt-4"
                      >
                        <RotateCw size={16} aria-hidden="true" />
                        Tentar novamente
                      </button>
                    )}
                  </div>
                ) : produtosFiltrados.length === 0 ? (
                  <div className="rounded-3xl border border-dashed border-cyan-900/20 p-10 text-center dark:border-cyan-300/20">
                    <ShoppingBag size={42} className="mx-auto text-orange-500" aria-hidden="true" />
                    <p className="mt-3 font-bold text-slate-500 dark:text-slate-400">
                      {produtos.length === 0
                        ? "Você ainda não cadastrou produtos."
                        : "Nenhum produto com esse filtro."}
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-3">
                    {produtosFiltrados.map((p) => (
                      <li
                        key={p.id_produto}
                        className="ui-card flex items-center gap-4 rounded-2xl bg-white/70 p-3 dark:bg-slate-800/60"
                      >
                        <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-orange-100 to-cyan-100 dark:from-slate-700 dark:to-slate-600">
                          {p.imagem ? (
                            <img
                              src={p.imagem}
                              alt={p.nome}
                              onError={(e) => {
                                e.currentTarget.onerror = null
                                e.currentTarget.style.display = "none"
                              }}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-orange-700 dark:text-orange-300">
                              <ShoppingBag size={28} aria-hidden="true" />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate font-black">{p.nome}</p>
                          <p className="truncate text-sm text-slate-500 dark:text-slate-400">
                            {nomeNegocio(p.id_negocio)} ·{" "}
                            <span className={`ui-chip min-h-0 px-2 py-1 text-xs ${p.status === "disponivel" ? "text-green-700 dark:text-green-300" : "text-red-700 dark:text-red-300"}`}>
                              {p.status === "disponivel" ? "Disponível" : "Indisponível"}
                            </span>
                          </p>
                          <p className="font-black text-orange-700 dark:text-orange-300">
                            {moedaBR(p.preco)}
                          </p>
                        </div>

                        <div className="flex flex-shrink-0 flex-col gap-2">
                          <Link
                            href={`/editar-produto/${p.id_produto}`}
                            className="ui-button ui-button-accent ui-button-sm"
                          >
                            <Pencil size={15} aria-hidden="true" />
                            Editar
                          </Link>
                          <button
                            type="button"
                            onClick={() => apagarProduto(p.id_produto)}
                            className="ui-button ui-button-danger ui-button-sm"
                          >
                            <Trash2 size={15} aria-hidden="true" />
                            Apagar
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

            </div>
          )}

        </div>
      </div>

      <Footer />
    </main>
  )
}
