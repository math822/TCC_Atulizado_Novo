"use client"

import Link from "next/link"
import { CalendarDays, Send } from "lucide-react"
import { useEffect, useState } from "react"

type AgendarServicoProps = {
  idNegocio: string
  nomeNegocio: string
  servicos?: string[]
}

type Horario = { horario: string; data_hora: string }

function dataLocalISO(data: Date) {
  const ano = data.getFullYear()
  const mes = String(data.getMonth() + 1).padStart(2, "0")
  const dia = String(data.getDate()).padStart(2, "0")
  return `${ano}-${mes}-${dia}`
}

function dataHoraLocalISO(data: Date) {
  data.setMinutes(data.getMinutes() - data.getTimezoneOffset())
  return data.toISOString().slice(0, 16)
}

export default function AgendarServico({ idNegocio, nomeNegocio, servicos = [] }: AgendarServicoProps) {
  const [servico, setServico] = useState("")
  const [data, setData] = useState("")
  const [dataHora, setDataHora] = useState("")
  const [horarios, setHorarios] = useState<Horario[]>([])
  const [configurada, setConfigurada] = useState<boolean | null>(null)
  const [carregandoConfiguracao, setCarregandoConfiguracao] = useState(true)
  const [carregandoHorarios, setCarregandoHorarios] = useState(false)
  const [erroHorarios, setErroHorarios] = useState("")
  const [observacoes, setObservacoes] = useState("")
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState("")
  const [precisaLogin, setPrecisaLogin] = useState(false)
  const [enviado, setEnviado] = useState(false)

  const servicosDisponiveis = Array.from(
    new Set(servicos.map((nome) => nome.trim()).filter(Boolean))
  )

  const hoje = dataLocalISO(new Date())
  const limite = dataLocalISO(new Date(Date.now() + 90 * 24 * 60 * 60 * 1000))
  const horarioMinimo = dataHoraLocalISO(new Date(Date.now() + 30 * 60 * 1000))
  const horarioMaximo = dataHoraLocalISO(new Date(Date.now() + 90 * 24 * 60 * 60 * 1000))

  useEffect(() => {
    setServico("")
    setObservacoes("")
    setErro("")
    setPrecisaLogin(false)
    setEnviado(false)
  }, [idNegocio])

  useEffect(() => {
    let ativo = true
    setCarregandoConfiguracao(true)
    setErroHorarios("")
    setConfigurada(null)
    setData("")
    setDataHora("")
    setHorarios([])

    fetch(`/api/agendamentos/horarios?id_negocio=${encodeURIComponent(idNegocio)}`)
      .then(async (resposta) => {
        const dados = await resposta.json().catch(() => ({}))
        if (!resposta.ok) throw new Error(dados.error || "Erro ao carregar opções de horário")
        return dados
      })
      .then((dados) => {
        if (ativo) setConfigurada(Boolean(dados.configurada))
      })
      .catch((error) => {
        if (ativo) setErroHorarios(error instanceof Error ? error.message : "Erro ao carregar opções de horário")
      })
      .finally(() => {
        if (ativo) setCarregandoConfiguracao(false)
      })

    return () => { ativo = false }
  }, [idNegocio])

  useEffect(() => {
    if (configurada !== true || !data) {
      setHorarios([])
      setCarregandoHorarios(false)
      return
    }

    let ativo = true
    setCarregandoHorarios(true)
    setErroHorarios("")
    setDataHora("")

    fetch(`/api/agendamentos/horarios?id_negocio=${encodeURIComponent(idNegocio)}&data=${encodeURIComponent(data)}`)
      .then(async (resposta) => {
        const dados = await resposta.json().catch(() => ({}))
        if (!resposta.ok) throw new Error(dados.error || "Erro ao carregar horários")
        return dados
      })
      .then((dados) => {
        if (!ativo) return
        setHorarios(Array.isArray(dados.horarios) ? dados.horarios : [])
      })
      .catch((error) => {
        if (ativo) setErroHorarios(error instanceof Error ? error.message : "Erro ao carregar horários")
      })
      .finally(() => {
        if (ativo) setCarregandoHorarios(false)
      })

    return () => { ativo = false }
  }, [configurada, data, idNegocio])

  async function enviarSolicitacao(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!servicosDisponiveis.includes(servico)) {
      setErro("Escolha um dos serviços disponíveis neste negócio.")
      return
    }

    setEnviando(true)
    setErro("")
    setPrecisaLogin(false)

    try {
      const resposta = await fetch("/api/agendamentos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_negocio: idNegocio,
          data_hora: configurada === false && dataHora ? new Date(dataHora).toISOString() : dataHora,
          servico,
          observacoes,
        }),
      })
      const dados = await resposta.json().catch(() => ({}))

      if (!resposta.ok) {
        setErro(dados.error || dados.erro || "Não foi possível enviar a solicitação.")
        setPrecisaLogin(resposta.status === 401)
        return
      }

      setEnviado(true)
    } catch {
      setErro("Falha de conexão. Tente novamente.")
    } finally {
      setEnviando(false)
    }
  }

  if (enviado) {
    return (
      <div className="future-card rounded-3xl p-6" role="status">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
          <CalendarDays size={24} aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-xl font-black">Solicitação enviada</h2>
        <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">
          O empreendedor de {nomeNegocio} vai analisar o horário. Acompanhe a resposta em seus agendamentos.
        </p>
        <Link
          href="/meus-agendamentos"
          className="press mt-5 inline-flex min-h-12 items-center rounded-2xl bg-orange-600 px-5 font-black text-white transition hover:bg-orange-700"
        >
          Ver meus agendamentos
        </Link>
      </div>
    )
  }

  const carregando = carregandoConfiguracao || carregandoHorarios

  return (
    <form onSubmit={enviarSolicitacao} className="future-card rounded-3xl p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-orange-100 text-orange-700 dark:bg-orange-950/30 dark:text-orange-300">
          <CalendarDays size={24} aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-xl font-black">Agendar atendimento</h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Escolha o serviço e um horário livre. O empreendedor confirmará a disponibilidade.
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        <div>
          <label htmlFor="servico-agendamento" className="text-sm font-black">Serviço desejado</label>
          <select
            id="servico-agendamento"
            value={servico}
            onChange={(evento) => setServico(evento.target.value)}
            required
            disabled={!servicosDisponiveis.length}
            className="mt-2 min-h-12 w-full rounded-2xl border border-cyan-900/15 bg-white px-4 text-base text-slate-900 outline-none transition focus:border-cyan-600 disabled:cursor-not-allowed disabled:opacity-60 dark:border-cyan-300/20 dark:bg-slate-900 dark:text-white"
          >
            <option value="">
              {servicosDisponiveis.length ? "Selecione um serviço" : "Nenhum serviço disponível"}
            </option>
            {servicosDisponiveis.map((nome) => <option key={nome} value={nome}>{nome}</option>)}
          </select>
        </div>

        {carregandoConfiguracao && <p className="text-sm font-semibold text-slate-500">Carregando opções de horário...</p>}
        {erroHorarios && <p role="alert" className="text-sm font-semibold text-red-600">{erroHorarios}</p>}

        {configurada === true && (
          <div>
            <label htmlFor="data-agendamento" className="text-sm font-black">Dia do atendimento</label>
            <input
              id="data-agendamento"
              type="date"
              value={data}
              onChange={(evento) => setData(evento.target.value)}
              min={hoje}
              max={limite}
              required
              className="mt-2 min-h-12 w-full rounded-2xl border border-cyan-900/15 bg-white px-4 text-base text-slate-900 outline-none transition focus:border-cyan-600 dark:border-cyan-300/20 dark:bg-slate-900 dark:text-white"
            />
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Escolha o dia para ver os horários livres.</p>
          </div>
        )}

        {configurada === true && data && carregandoHorarios && (
          <p className="text-sm font-semibold text-slate-500">Carregando horários livres...</p>
        )}

        {configurada === true && data && !carregandoHorarios && (
          <div>
            <label htmlFor="horario-agendamento" className="text-sm font-black">Horário livre</label>
            {horarios.length ? (
              <select
                id="horario-agendamento"
                value={dataHora}
                onChange={(evento) => setDataHora(evento.target.value)}
                required
                className="mt-2 min-h-12 w-full rounded-2xl border border-cyan-900/15 bg-white px-4 text-base text-slate-900 outline-none focus:border-cyan-600 dark:border-cyan-300/20 dark:bg-slate-900 dark:text-white"
              >
                <option value="">Selecione um horário</option>
                {horarios.map((item) => <option key={item.data_hora} value={item.data_hora}>{item.horario}</option>)}
              </select>
            ) : (
              <p className="mt-2 rounded-2xl bg-amber-50 p-4 text-sm font-semibold text-amber-800 dark:bg-amber-950/30 dark:text-amber-200">Não há horários livres neste dia. Escolha outra data.</p>
            )}
          </div>
        )}

        {configurada === false && (
          <div>
            <label htmlFor="data-hora-agendamento" className="text-sm font-black">Data e horário desejados</label>
            <input
              id="data-hora-agendamento"
              type="datetime-local"
              value={dataHora}
              onChange={(evento) => setDataHora(evento.target.value)}
              min={horarioMinimo}
              max={horarioMaximo}
              required
              className="mt-2 min-h-12 w-full rounded-2xl border border-cyan-900/15 bg-white px-4 text-base text-slate-900 outline-none focus:border-cyan-600 dark:border-cyan-300/20 dark:bg-slate-900 dark:text-white"
            />
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">O empreendedor ainda não definiu intervalos fixos; ele confirmará ou recusará esta solicitação.</p>
          </div>
        )}

        <div>
          <label htmlFor="observacoes-agendamento" className="text-sm font-black">
            Observações <span className="font-semibold text-slate-500 dark:text-slate-400">(opcional)</span>
          </label>
          <textarea
            id="observacoes-agendamento"
            value={observacoes}
            onChange={(evento) => setObservacoes(evento.target.value)}
            maxLength={1000}
            rows={3}
            placeholder="Conte algum detalhe que ajude o empreendedor a se preparar."
            className="mt-2 w-full resize-y rounded-2xl border border-cyan-900/15 bg-white px-4 py-3 text-base text-slate-900 outline-none focus:border-cyan-600 dark:border-cyan-300/20 dark:bg-slate-900 dark:text-white"
          />
        </div>
      </div>

      {erro && (
        <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300" role="alert">
          <p>{erro}</p>
          {precisaLogin && (
            <Link href={`/login?redirect=/negocio/${idNegocio}`} className="mt-2 inline-flex min-h-10 items-center font-black underline">Entrar na minha conta</Link>
          )}
        </div>
      )}

      <button
        type="submit"
        disabled={enviando || carregando || configurada === null || Boolean(erroHorarios) || !servicosDisponiveis.length || !servico || !dataHora || (configurada === true && !horarios.length)}
        className="press mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-orange-600 px-5 font-black text-white shadow-lg shadow-orange-600/20 transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Send size={18} aria-hidden="true" />
        {enviando ? "Enviando..." : "Solicitar horário"}
      </button>
    </form>
  )
}
