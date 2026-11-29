"use client"

import { useEffect, useRef, useState } from "react"
import { Search, Store, Tag } from "lucide-react"

type SugestaoNegocio = {
  id_negocio: string
  nome: string
  endereco?: { cidade: string | null; bairro: string | null } | null
  categoria?: { nome: string } | null
}
type SugestaoCategoria = { id_categoria: string; nome: string }

type Props = {
  busca?: string
  setBusca?: (valor: string) => void
  className?: string
  inputClassName?: string
  placeholder?: string
  id?: string
}

export default function SearchBar({
  busca,
  setBusca,
  className = "",
  inputClassName = "",
  placeholder = "Buscar no site...",
  id = "busca-navegacao"
}: Props) {
  const [q, setQ] = useState(busca ?? "")
  const [negocios, setNegocios] = useState<SugestaoNegocio[]>([])
  const [categorias, setCategorias] = useState<SugestaoCategoria[]>([])
  const [aberto, setAberto] = useState(false)
  const [carregando, setCarregando] = useState(false)
  const [destaque, setDestaque] = useState(-1)
  const caixaRef = useRef<HTMLDivElement>(null)
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null)
  const requisicao = useRef(0)

  // Mantém sincronizado com o estado da home (se houver)
  useEffect(() => {
    if (busca !== undefined) setQ(busca)
  }, [busca])

  // Fecha ao clicar fora
  useEffect(() => {
    function aoClicarFora(e: MouseEvent) {
      if (caixaRef.current && !caixaRef.current.contains(e.target as Node)) {
        setAberto(false)
      }
    }
    document.addEventListener("mousedown", aoClicarFora)
    return () => document.removeEventListener("mousedown", aoClicarFora)
  }, [])

  function aoDigitar(valor: string) {
    setQ(valor)
    setBusca?.(valor)
    setDestaque(-1)
    requisicao.current++

    if (temporizador.current) clearTimeout(temporizador.current)

    if (valor.trim().length < 2) {
      setNegocios([])
      setCategorias([])
      setCarregando(false)
      setAberto(false)
      return
    }

    setCarregando(true)
    const idRequisicao = requisicao.current

    temporizador.current = setTimeout(async () => {
      try {
        const r = await fetch(`/api/busca?q=${encodeURIComponent(valor.trim())}`)
        if (!r.ok) return
        const dados = await r.json()
        if (idRequisicao !== requisicao.current) return
        setNegocios(Array.isArray(dados.negocios) ? dados.negocios : [])
        setCategorias(Array.isArray(dados.categorias) ? dados.categorias : [])
        setAberto(true)
      } catch {
        /* ignora */
      } finally {
        if (idRequisicao === requisicao.current) setCarregando(false)
      }
    }, 250)
  }

  const total = negocios.length + categorias.length

  function irParaNegocio(id: string) {
    setAberto(false)
    window.location.href = `/negocio/${id}`
  }

  function irParaCategoria(nome: string) {
    setAberto(false)
    window.location.href = `/categorias/${encodeURIComponent(nome)}`
  }

  function enviar() {
    setAberto(false)
    if (setBusca) {
      setBusca(q)
      if (typeof document !== "undefined") {
        document.getElementById("negocios")?.scrollIntoView({ behavior: "smooth" })
      }
    } else {
      window.location.href = `/?busca=${encodeURIComponent(q)}`
    }
  }

  function aoPressionarTecla(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setAberto(true)
      setDestaque((d) => Math.min(d + 1, total - 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setDestaque((d) => Math.max(d - 1, -1))
    } else if (e.key === "Enter") {
      e.preventDefault()
      if (destaque >= 0 && destaque < negocios.length) {
        irParaNegocio(negocios[destaque].id_negocio)
      } else if (destaque >= negocios.length) {
        const cat = categorias[destaque - negocios.length]
        if (cat) irParaCategoria(cat.nome)
      } else {
        enviar()
      }
    } else if (e.key === "Escape") {
      setAberto(false)
    }
  }

  return (
    <div ref={caixaRef} className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">
        Buscar lojas, serviços ou produtos
      </label>
      <input
        id={id}
        type="search"
        role="combobox"
        aria-expanded={aberto && total > 0}
        aria-busy={carregando}
        aria-autocomplete="list"
        aria-controls={aberto ? `${id}-sugestoes` : undefined}
        aria-activedescendant={destaque >= 0 ? `${id}-sugestao-${destaque}` : undefined}
        autoComplete="off"
        value={q}
        onChange={(e) => aoDigitar(e.target.value)}
        onKeyDown={aoPressionarTecla}
        onFocus={() => total > 0 && setAberto(true)}
        placeholder={placeholder}
        className={inputClassName}
      />

      <span aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 flex -translate-y-1/2 items-center justify-center text-cyan-700 dark:text-cyan-300">
        {carregando ? <span className="ui-spinner h-5 w-5" /> : <Search size={20} />}
      </span>

      {aberto && (
        <div className="ui-dropdown absolute left-0 right-0 top-full z-50 mt-3 overflow-hidden text-slate-900 dark:text-white">
          {total === 0 ? (
            <div className="flex items-center gap-3 px-4 py-4 text-sm text-slate-500 dark:text-slate-400">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-slate-800">
                <Search size={17} aria-hidden="true" />
              </span>
              Nenhuma sugestão encontrada.
            </div>
          ) : (
            <ul id={`${id}-sugestoes`} role="listbox" className="max-h-80 overflow-y-auto py-1">
              {negocios.map((n, i) => (
                <li key={n.id_negocio} role="presentation">
                  <button
                    id={`${id}-sugestao-${i}`}
                    type="button"
                    role="option"
                    aria-selected={destaque === i}
                    onMouseEnter={() => setDestaque(i)}
                    onClick={() => irParaNegocio(n.id_negocio)}
                    className={`ui-suggestion flex w-full items-center gap-3 px-4 py-3 text-left ${
                      destaque === i ? "bg-orange-50/70 dark:bg-slate-800/70" : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
                    }`}
                  >
                    <span aria-hidden="true" className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300">
                      <Store size={18} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold">{n.nome}</span>
                      <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                        {n.categoria?.nome ? `${n.categoria.nome} · ` : ""}
                        {n.endereco?.cidade || "Negócio local"}
                      </span>
                    </span>
                  </button>
                </li>
              ))}

              {categorias.map((c, i) => {
                const idx = negocios.length + i
                return (
                  <li key={c.id_categoria} role="presentation">
                    <button
                      id={`${id}-sugestao-${idx}`}
                      type="button"
                      role="option"
                      aria-selected={destaque === idx}
                      onMouseEnter={() => setDestaque(idx)}
                      onClick={() => irParaCategoria(c.nome)}
                      className={`ui-suggestion flex w-full items-center gap-3 px-4 py-3 text-left ${
                        destaque === idx ? "bg-cyan-50/70 dark:bg-slate-800/70" : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
                      }`}
                    >
                      <span aria-hidden="true" className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-cyan-50 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-300">
                        <Tag size={18} />
                      </span>
                      <span className="min-w-0 flex-1 truncate font-bold text-cyan-800 dark:text-cyan-200">
                        {c.nome}
                      </span>
                      <span className="text-xs text-slate-600 dark:text-slate-400">categoria</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
