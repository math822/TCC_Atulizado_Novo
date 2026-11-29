"use client"

import { Copy } from "lucide-react"
import toast from "react-hot-toast"

export default function PixCopiar({ chave }: { chave: string }) {
  async function copiar() {
    try {
      await navigator.clipboard.writeText(chave)
      toast.success("Chave Pix copiada")
    } catch {
      toast.error("Não foi possível copiar. Selecione a chave manualmente.")
    }
  }

  return (
    <div className="ui-card rounded-3xl p-6 sm:p-8">
      <h2 className="mb-4 text-3xl font-black text-orange-700 dark:text-orange-300">Pagamento via Pix</h2>
      <p className="break-all rounded-2xl bg-slate-100 p-4 font-black text-slate-900 dark:bg-slate-800 dark:text-white">{chave}</p>
      <button type="button" onClick={copiar} className="ui-button ui-button-primary ui-button-block mt-4">
        <Copy size={18} aria-hidden="true" /> Copiar chave Pix
      </button>
      <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">Combine o valor e envie o comprovante pelo chat para confirmação do vendedor.</p>
    </div>
  )
}
