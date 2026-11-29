"use client"

import { useState } from "react"
import toast from "react-hot-toast"

type Intervalo = { dia_semana: number; hora_inicio: string; hora_fim: string }

type Props = {
  idNegocio: string
  iniciais: Intervalo[]
}

const dias = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"]

export default function ConfigurarDisponibilidade({ idNegocio, iniciais }: Props) {
  const [intervalos, setIntervalos] = useState<Intervalo[]>(() => iniciais.length
    ? iniciais
    : dias.map((_, dia_semana) => ({ dia_semana, hora_inicio: "09:00", hora_fim: "18:00" })))
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState("")

  function alterar(index: number, campo: keyof Intervalo, valor: string | number) {
    setIntervalos((atuais) => atuais.map((item, i) => i === index ? { ...item, [campo]: valor } : item))
  }

  function alternarAtendimento(index: number, ativo: boolean) {
    setIntervalos((atuais) => atuais.map((item, i) => i === index
      ? { ...item, hora_inicio: ativo ? "09:00" : "", hora_fim: ativo ? "18:00" : "" }
      : item))
  }

  async function salvar() {
    setSalvando(true)
    setErro("")
    try {
      const resposta = await fetch(`/api/negocios/${idNegocio}/disponibilidades`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ disponibilidades: intervalos.filter((item) => item.hora_inicio && item.hora_fim) })
      })
      const dados = await resposta.json()
      if (!resposta.ok) throw new Error(dados.error || "Erro ao salvar horários")
      toast.success("Horários de atendimento salvos")
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Erro ao salvar horários")
    } finally {
      setSalvando(false)
    }
  }

  return (
    <section className="space-y-4 rounded-2xl border border-cyan-900/10 bg-cyan-50/50 p-5 dark:border-cyan-300/10 dark:bg-cyan-950/20">
      <div>
        <h3 className="text-xl font-black">Horários de atendimento</h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Desative os dias sem atendimento ou adicione mais de um intervalo por dia. Os clientes verão apenas horários livres.</p>
      </div>
      <div className="space-y-3">
        {intervalos.map((item, index) => (
          <div key={index} className="grid gap-3 rounded-xl bg-white p-3 dark:bg-slate-900 sm:grid-cols-[1fr_auto_auto_auto_auto] sm:items-center">
            <select
              aria-label={`Dia do intervalo ${index + 1}`}
              value={item.dia_semana}
              onChange={(evento) => alterar(index, "dia_semana", Number(evento.target.value))}
              className="rounded-xl border border-slate-200 bg-slate-50 p-2 font-bold dark:border-slate-700 dark:bg-slate-800"
            >
              {dias.map((dia, valor) => <option key={dia} value={valor}>{dia}</option>)}
            </select>
            <label className="flex items-center gap-2 text-sm font-bold">
              <input type="checkbox" checked={item.hora_inicio !== ""} onChange={(evento) => alternarAtendimento(index, evento.target.checked)} />
              Atende
            </label>
            <input aria-label={`Início do intervalo ${index + 1}`} type="time" value={item.hora_inicio} disabled={!item.hora_inicio} onChange={(evento) => alterar(index, "hora_inicio", evento.target.value)} className="rounded-xl border border-slate-200 bg-slate-50 p-2 dark:border-slate-700 dark:bg-slate-800" />
            <input aria-label={`Fim do intervalo ${index + 1}`} type="time" value={item.hora_fim} disabled={!item.hora_fim} onChange={(evento) => alterar(index, "hora_fim", evento.target.value)} className="rounded-xl border border-slate-200 bg-slate-50 p-2 dark:border-slate-700 dark:bg-slate-800" />
            <button type="button" onClick={() => setIntervalos((atuais) => atuais.filter((_, i) => i !== index))} className="min-h-10 rounded-xl border border-red-200 px-3 text-sm font-bold text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950/40">
              Remover
            </button>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => setIntervalos((atuais) => [...atuais, { dia_semana: 0, hora_inicio: "09:00", hora_fim: "18:00" }])} className="press min-h-11 rounded-2xl border border-cyan-900/15 px-4 font-black text-cyan-700 hover:bg-cyan-50 dark:border-cyan-300/20 dark:text-cyan-300 dark:hover:bg-slate-800">
          Adicionar intervalo
        </button>
        <button type="button" onClick={salvar} disabled={salvando} className="press min-h-11 rounded-2xl bg-cyan-700 px-5 font-black text-white transition hover:bg-cyan-800 disabled:opacity-50">
          {salvando ? "Salvando..." : "Salvar horários"}
        </button>
      </div>
      {erro && <p role="alert" className="font-bold text-red-600">{erro}</p>}
    </section>
  )
}
