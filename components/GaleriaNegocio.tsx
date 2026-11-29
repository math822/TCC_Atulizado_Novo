"use client"

import { ArrowDown, ArrowUp, Star, Trash2 } from "lucide-react"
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
        aria-label="Enviar fotos do negócio"
        disabled={enviando || fotos.length >= 10}
        onChange={(event) => {
          enviarFotos(event.target.files)
          event.target.value = ""
        }}
        className="ui-file-input"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {fotos.map((foto, indice) => (
          <div key={foto.id_foto} className="ui-card overflow-hidden">
            <img src={foto.url} alt={`Foto ${indice + 1} do negócio`} className="aspect-[16/10] w-full object-cover" />
            <div className="flex flex-wrap items-center gap-2 bg-white p-3 dark:bg-slate-900">
              <span className="mr-auto text-sm font-black">{foto.capa ? "Capa" : `Foto ${indice + 1}`}</span>
              <button type="button" aria-label={`Mover foto ${indice + 1} para cima`} onClick={() => mover(indice, -1)} disabled={indice === 0} className="ui-icon-button"><ArrowUp size={17} aria-hidden="true" /></button>
              <button type="button" aria-label={`Mover foto ${indice + 1} para baixo`} onClick={() => mover(indice, 1)} disabled={indice === fotos.length - 1} className="ui-icon-button"><ArrowDown size={17} aria-hidden="true" /></button>
              {!foto.capa && <button type="button" aria-label={`Definir foto ${indice + 1} como capa`} onClick={() => definirCapa(foto.id_foto)} className="ui-button ui-button-accent ui-button-sm"><Star size={15} aria-hidden="true" /> Capa</button>}
              <button type="button" aria-label={`Excluir foto ${indice + 1}`} onClick={() => excluir(foto.id_foto)} className="ui-button ui-button-ghost ui-button-sm text-red-700 hover:bg-red-50 hover:text-red-800 dark:text-red-300 dark:hover:bg-red-950/30 dark:hover:text-red-200"><Trash2 size={15} aria-hidden="true" /> Excluir</button>
            </div>
          </div>
        ))}
      </div>

      {enviando && <p role="status" className="flex items-center gap-2 font-bold text-orange-700 dark:text-orange-300"><span className="ui-spinner" aria-hidden="true" /> Enviando imagens...</p>}
      {mensagem && <p role="alert" className="rounded-2xl bg-red-50 p-3 font-bold text-red-700 dark:bg-red-950/30 dark:text-red-300">{mensagem}</p>}
    </section>
  )
}
