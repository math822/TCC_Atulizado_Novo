"use client"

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
    <div className="future-card rounded-3xl p-6 sm:p-8">
      <h2 className="mb-4 text-3xl font-black text-orange-600">Pagamento via Pix</h2>
      <p className="break-all rounded-2xl bg-slate-100 p-4 font-black text-slate-900 dark:bg-slate-800 dark:text-white">{chave}</p>
      <button type="button" onClick={copiar} className="press mt-4 min-h-12 w-full rounded-2xl bg-orange-600 px-5 font-black text-white transition hover:bg-orange-700">
        Copiar chave Pix
      </button>
      <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">Combine o valor e envie o comprovante pelo chat para confirmação do vendedor.</p>
    </div>
  )
}
