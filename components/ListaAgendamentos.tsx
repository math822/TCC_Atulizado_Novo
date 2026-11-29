"use client"

import Link from "next/link"
import { CalendarDays, Check, CheckCircle2, Clock3, RefreshCw, Store, UserRound, X } from "lucide-react"
import { useCallback, useEffect, useState } from "react"
import { statusAgendamento } from "../app/lib/agendamento"

type Status = keyof typeof statusAgendamento

type AgendamentoItem = {
  id_agendamento: string
  data_hora: string
  duracao_minutos: number
  servico: string
  observacoes: string | null
  status: Status
  negocio?: {
    id_negocio: string
    nome: string
  }
  cliente?: {
    id_usuario: string
    nome: string
    telefone: string | null
  }
}

type ListaAgendamentosProps = {
  papel: "cliente" | "empreendedor"
  idNegocio?: string
  titulo?: string
}

const coresStatus: Record<Status, string> = {
  pendente: "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300",
  confirmado: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300",
  recusado: "bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-300",
  cancelado: "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  concluido: "bg-cyan-100 text-cyan-800 dark:bg-cyan-950/50 dark:text-cyan-300",
}

const formatador = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
})

export default function ListaAgendamentos({ papel, idNegocio, titulo }: ListaAgendamentosProps) {
  const [agendamentos, setAgendamentos] = useState<AgendamentoItem[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState("")
  const [acaoEmAndamento, setAcaoEmAndamento] = useState("")

  const carregar = useCallback(async () => {
    setCarregando(true)
    setErro("")

    try {
      const parametros = new URLSearchParams({ papel })
      if (idNegocio) parametros.set("id_negocio", idNegocio)

      const resposta = await fetch(`/api/agendamentos?${parametros.toString()}`)
      const dados = await resposta.json().catch(() => ({}))

      if (!resposta.ok) {
        setErro(dados.error || dados.erro || "Não foi possível carregar os agendamentos.")
        return
      }

      setAgendamentos(dados.agendamentos || [])
    } catch {
      setErro("Falha de conexão. Tente novamente.")
    } finally {
      setCarregando(false)
    }
  }, [papel, idNegocio])

  useEffect(() => {
    carregar()
  }, [carregar])

  async function alterarStatus(id: string, status: Status) {
    setAcaoEmAndamento(id)
    setErro("")

    try {
      const resposta = await fetch(`/api/agendamentos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })
      const dados = await resposta.json().catch(() => ({}))

      if (!resposta.ok) {
        setErro(dados.error || dados.erro || "Não foi possível atualizar o agendamento.")
        return
      }

      await carregar()
    } catch {
      setErro("Falha de conexão. Tente novamente.")
    } finally {
      setAcaoEmAndamento("")
    }
  }

  return (
    <section className="future-card rounded-3xl p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black">{titulo || (papel === "cliente" ? "Meus agendamentos" : "Solicitações de agendamento")}</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {papel === "cliente"
              ? "Acompanhe as respostas e cancele quando precisar."
              : "Confirme, recuse e acompanhe os atendimentos solicitados."}
          </p>
        </div>
        <button
          type="button"
          onClick={carregar}
          disabled={carregando}
          className="ui-button ui-button-secondary ui-button-sm"
        >
          {carregando ? <span className="ui-spinner" aria-hidden="true" /> : <RefreshCw size={17} aria-hidden="true" />}
          Atualizar
        </button>
      </div>

      {erro && (
        <p className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300" role="alert">
          {erro}
        </p>
      )}

      {carregando && !agendamentos.length ? (
        <div className="mt-6 space-y-3" role="status" aria-label="Carregando agendamentos">
          <span className="sr-only">Carregando agendamentos...</span>
          <div className="ui-skeleton h-24 rounded-2xl" />
          <div className="ui-skeleton h-24 rounded-2xl" />
        </div>
      ) : !agendamentos.length ? (
        <div className="mt-6 rounded-2xl border border-dashed border-cyan-900/20 p-8 text-center dark:border-cyan-300/20">
          <CalendarDays size={30} className="mx-auto text-cyan-700 dark:text-cyan-300" aria-hidden="true" />
          <p className="mt-3 font-black">Nenhum agendamento por aqui</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {papel === "cliente"
              ? "Ao solicitar um horário em um negócio participante, ele aparecerá nesta lista."
              : "As solicitações dos clientes aparecerão nesta lista."}
          </p>
          {papel === "cliente" && (
            <Link href="/negocio" className="ui-button ui-button-accent ui-button-sm ui-link-action mt-4">
              Explorar negócios <span aria-hidden="true">→</span>
            </Link>
          )}
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {agendamentos.map((agendamento) => {
            const ocupado = acaoEmAndamento === agendamento.id_agendamento
            const podeConfirmar = papel === "empreendedor" && agendamento.status === "pendente"
            const podeRecusar = papel === "empreendedor" && agendamento.status === "pendente"
            const podeConcluir = papel === "empreendedor" && agendamento.status === "confirmado"
            const podeCancelar =
              agendamento.status === "pendente" ||
              (agendamento.status === "confirmado" && (papel === "cliente" || papel === "empreendedor"))

            return (
              <article key={agendamento.id_agendamento} className="rounded-2xl border border-cyan-900/10 bg-white p-5 dark:border-cyan-300/10 dark:bg-slate-900/70">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-black">{agendamento.servico}</h3>
                    <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
                      <CalendarDays size={16} aria-hidden="true" />
                      {formatador.format(new Date(agendamento.data_hora))}
                    </p>
                    <p className="mt-1 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                      <Clock3 size={16} aria-hidden="true" />
                      Duração estimada: {agendamento.duracao_minutos} min
                    </p>
                  </div>
                  <span className={`ui-chip ${coresStatus[agendamento.status]}`}>
                    {statusAgendamento[agendamento.status]}
                  </span>
                </div>

                <div className="mt-4 grid gap-2 text-sm text-slate-600 dark:text-slate-300 sm:grid-cols-2">
                  {agendamento.negocio && (
                    <Link href={`/negocio/${agendamento.negocio.id_negocio}`} className="ui-link-action flex items-center gap-2 font-bold text-cyan-800 hover:text-cyan-900 dark:text-cyan-300 dark:hover:text-cyan-200">
                      <Store size={16} aria-hidden="true" />
                      {agendamento.negocio.nome}
                    </Link>
                  )}
                  {agendamento.cliente && (
                    <p className="flex items-center gap-2">
                      <UserRound size={16} aria-hidden="true" />
                      {agendamento.cliente.nome}
                      {agendamento.cliente.telefone ? ` · ${agendamento.cliente.telefone}` : ""}
                    </p>
                  )}
                </div>

                {agendamento.observacoes && (
                  <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm leading-relaxed text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                    {agendamento.observacoes}
                  </p>
                )}

                {(podeConfirmar || podeRecusar || podeConcluir || podeCancelar) && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {podeConfirmar && (
                      <button
                        type="button"
                        onClick={() => alterarStatus(agendamento.id_agendamento, "confirmado")}
                        disabled={ocupado}
                        className="ui-button ui-button-success ui-button-sm"
                      >
                        <Check size={16} aria-hidden="true" /> Confirmar
                      </button>
                    )}
                    {podeRecusar && (
                      <button
                        type="button"
                        onClick={() => alterarStatus(agendamento.id_agendamento, "recusado")}
                        disabled={ocupado}
                        className="ui-button ui-button-ghost ui-button-sm text-red-700 hover:bg-red-50 hover:text-red-800 dark:text-red-300 dark:hover:bg-red-950/30 dark:hover:text-red-200"
                      >
                        <X size={16} aria-hidden="true" /> Recusar
                      </button>
                    )}
                    {podeConcluir && (
                      <button
                        type="button"
                        onClick={() => alterarStatus(agendamento.id_agendamento, "concluido")}
                        disabled={ocupado}
                        className="ui-button ui-button-accent ui-button-sm"
                      >
                        <CheckCircle2 size={16} aria-hidden="true" /> Concluir
                      </button>
                    )}
                    {podeCancelar && (
                      <button
                        type="button"
                        onClick={() => alterarStatus(agendamento.id_agendamento, "cancelado")}
                        disabled={ocupado}
                        className="ui-button ui-button-secondary ui-button-sm"
                      >
                        <X size={16} aria-hidden="true" /> Cancelar
                      </button>
                    )}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
