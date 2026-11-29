"use client"

import { useEffect, useRef, useState } from "react"

interface OpcaoConfirmacao {
  titulo: string
  texto: string
  rotuloConfirmar?: string
  perigoso?: boolean
}

let abrirDialogo: ((opcao: OpcaoConfirmacao) => Promise<boolean>) | null = null

// Uso: if (!(await confirmar({ titulo: "Apagar produto?", texto: "..." }))) return
export function confirmar(opcao: OpcaoConfirmacao): Promise<boolean> {
  if (!abrirDialogo) {
    return Promise.resolve(window.confirm(`${opcao.titulo}\n\n${opcao.texto}`))
  }
  return abrirDialogo(opcao)
}

export default function Confirmar() {
  const [opcao, setOpcao] = useState<OpcaoConfirmacao | null>(null)
  const resolver = useRef<((valor: boolean) => void) | null>(null)
  const dialogoRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    abrirDialogo = (novaOpcao) =>
      new Promise<boolean>((resolve) => {
        resolver.current = resolve
        setOpcao(novaOpcao)
      })

    return () => {
      abrirDialogo = null
    }
  }, [])

  function responder(valor: boolean) {
    resolver.current?.(valor)
    resolver.current = null
    setOpcao(null)
  }

  useEffect(() => {
    if (!opcao) return

    const focoAnterior = document.activeElement as HTMLElement | null
    const dialogo = dialogoRef.current
    const focaveis = dialogo?.querySelectorAll<HTMLElement>('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')
    const cancelar = dialogo?.querySelector<HTMLElement>('[data-cancelar]')
    ;(cancelar || focaveis?.[0])?.focus()

    function aoTeclar(e: KeyboardEvent) {
      if (e.key === "Escape") {
        responder(false)
        return
      }

      if (e.key !== "Tab" || !focaveis?.length) return

      const primeiro = focaveis[0]
      const ultimo = focaveis[focaveis.length - 1]

      if (e.shiftKey && document.activeElement === primeiro) {
        e.preventDefault()
        ultimo.focus()
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault()
        primeiro.focus()
      }
    }

    document.addEventListener("keydown", aoTeclar)
    return () => {
      document.removeEventListener("keydown", aoTeclar)
      focoAnterior?.focus()
    }
  }, [opcao])

  if (!opcao) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirmar-titulo"
      aria-describedby="confirmar-texto"
      onClick={() => responder(false)}
      className="ui-backdrop fixed inset-0 z-[100] flex items-center justify-center p-4"
    >
      <div
        ref={dialogoRef}
        onClick={(e) => e.stopPropagation()}
        className="ui-modal w-full max-w-md rounded-3xl p-7"
      >
        <h2 id="confirmar-titulo" className="text-2xl font-black text-slate-950 dark:text-white">
          {opcao.titulo}
        </h2>

        <p id="confirmar-texto" className="mt-3 leading-relaxed text-slate-600 dark:text-slate-300">{opcao.texto}</p>

        <div className="mt-7 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => responder(true)}
            className={
              opcao.perigoso
                ? "ui-button ui-button-danger flex-1"
                : "ui-button ui-button-primary flex-1"
            }
          >
            {opcao.rotuloConfirmar || "Confirmar"}
          </button>

          <button
            type="button"
            data-cancelar
            onClick={() => responder(false)}
            className="ui-button ui-button-secondary"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  )
}
