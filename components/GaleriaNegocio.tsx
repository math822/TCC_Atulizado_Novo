"use client"

import { useState } from "react"
import toast from "react-hot-toast"

type Foto = {
  id_foto: string
  url: string
  capa: boolean
  ordem: number
}

type Props = { idNegocio: string; fotosIniciais: Foto[] }

export default function GaleriaNegocio({ idNegocio, fotosIniciais }: Props) {
  const [fotos, setFotos] = useState<Foto[]>(fotosIniciais)
  const [enviando, setEnviando] = useState(false)
  const [mensagem, setMensagem] = useState("")

  async function enviarFotos(arquivos: FileList | null) {
    if (!arquivos?.length) return
    setEnviando(true)
    setMensagem("")

    try {
      for (const arquivo of Array.from(arquivos)) {
        const formData = new FormData()
        formData.append("arquivo", arquivo)
        const upload = await fetch("/api/upload", { method: "POST", body: formData })
        const dadosUpload = await upload.json()
        if (!upload.ok) throw new Error(dadosUpload.error || "Falha no upload")

        const resposta = await fetch(`/api/negocios/${idNegocio}/fotos`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: dadosUpload.url })
        })
        const dados = await resposta.json()
        if (!resposta.ok) throw new Error(dados.error || "Falha ao salvar foto")
        setFotos((atuais) => [...atuais, dados.foto])
      }
      toast.success("Fotos atualizadas")
    } catch (error) {
      setMensagem(error instanceof Error ? error.message : "Erro ao enviar fotos")
    } finally {
      setEnviando(false)
    }
  }

  async function mover(indice: number, direcao: -1 | 1) {
    const destino = indice + direcao
    if (destino < 0 || destino >= fotos.length) return
    const reordenadas = [...fotos]
    const [foto] = reordenadas.splice(indice, 1)
    reordenadas.splice(destino, 0, foto)
    const ordenadas = reordenadas.map((item, ordem) => ({ ...item, ordem }))
    setFotos(ordenadas)
    await salvarOrdem(ordenadas)
  }

  async function salvarOrdem(lista: Foto[]) {
    const resposta = await fetch(`/api/negocios/${idNegocio}/fotos`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fotos: lista.map((foto) => ({ id_foto: foto.id_foto, ordem: foto.ordem })) })
    })
    const dados = await resposta.json()
    if (!resposta.ok) setMensagem(dados.error || "Erro ao ordenar fotos")
  }

  async function definirCapa(idFoto: string) {
    const resposta = await fetch(`/api/negocios/${idNegocio}/fotos`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ capa_id: idFoto })
    })
    const dados = await resposta.json()
    if (!resposta.ok) {
      setMensagem(dados.error || "Erro ao definir capa")
      return
    }
    setFotos((atuais) => atuais.map((foto) => ({ ...foto, capa: foto.id_foto === idFoto })))
  }

  async function excluir(idFoto: string) {
    const resposta = await fetch(`/api/negocios/${idNegocio}/fotos?id_foto=${encodeURIComponent(idFoto)}`, {
      method: "DELETE"
    })
    const dados = await resposta.json()
    if (!resposta.ok) {
      setMensagem(dados.error || "Erro ao excluir foto")
      return
    }
    setFotos(dados.fotos)
  }

  return (
    <section className="space-y-4">
      <div>
        <h3 className="text-xl font-black text-slate-900 dark:text-white">Galeria de fotos</h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Envie até 10 imagens, escolha a capa e defina a ordem.</p>
      </div>

      <input
        type="file"
        accept="image/*"
        multiple
        disabled={enviando || fotos.length >= 10}
        onChange={(event) => {
          enviarFotos(event.target.files)
          event.target.value = ""
        }}
        className="w-full rounded-2xl border border-cyan-900/10 bg-slate-50/90 p-4 dark:border-cyan-300/10 dark:bg-slate-800 dark:text-white"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {fotos.map((foto, indice) => (
          <div key={foto.id_foto} className="overflow-hidden rounded-2xl border border-cyan-900/10 dark:border-cyan-300/10">
            <img src={foto.url} alt={`Foto ${indice + 1} do negócio`} className="aspect-[16/10] w-full object-cover" />
            <div className="flex flex-wrap items-center gap-2 bg-white p-3 dark:bg-slate-900">
              <span className="mr-auto text-sm font-black">{foto.capa ? "Capa" : `Foto ${indice + 1}`}</span>
              <button type="button" onClick={() => mover(indice, -1)} disabled={indice === 0} className="rounded-xl bg-slate-100 px-3 py-2 font-bold disabled:opacity-40 dark:bg-slate-800">↑</button>
              <button type="button" onClick={() => mover(indice, 1)} disabled={indice === fotos.length - 1} className="rounded-xl bg-slate-100 px-3 py-2 font-bold disabled:opacity-40 dark:bg-slate-800">↓</button>
              {!foto.capa && <button type="button" onClick={() => definirCapa(foto.id_foto)} className="rounded-xl bg-cyan-100 px-3 py-2 font-bold text-cyan-900 dark:bg-cyan-950 dark:text-cyan-100">Capa</button>}
              <button type="button" onClick={() => excluir(foto.id_foto)} className="rounded-xl bg-red-100 px-3 py-2 font-bold text-red-700 dark:bg-red-950 dark:text-red-200">Excluir</button>
            </div>
          </div>
        ))}
      </div>

      {enviando && <p className="font-bold text-orange-600">Enviando imagens...</p>}
      {mensagem && <p role="alert" className="font-bold text-red-600">{mensagem}</p>}
    </section>
  )
}
