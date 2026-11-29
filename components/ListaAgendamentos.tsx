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
          className="press inline-flex min-h-11 items-center gap-2 rounded-2xl border border-cyan-900/15 px-4 text-sm font-black text-slate-700 transition hover:bg-slate-50 disabled:opacity-60 dark:border-cyan-300/20 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <RefreshCw size={17} className={carregando ? "animate-spin" : ""} aria-hidden="true" />
          Atualizar
        </button>
      </div>

      {erro && (
        <p className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300" role="alert">
          {erro}
        </p>
      )}

      {carregando && !agendamentos.length ? (
        <p className="mt-6 py-8 text-center text-sm font-semibold text-slate-500 dark:text-slate-400">Carregando agendamentos...</p>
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
            <Link href="/negocio" className="mt-4 inline-flex min-h-11 items-center font-black text-cyan-700 hover:text-cyan-800 dark:text-cyan-300">
              Explorar negócios →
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
                  <span className={`rounded-full px-3 py-1 text-xs font-black ${coresStatus[agendamento.status]}`}>
                    {statusAgendamento[agendamento.status]}
                  </span>
                </div>

                <div className="mt-4 grid gap-2 text-sm text-slate-600 dark:text-slate-300 sm:grid-cols-2">
                  {agendamento.negocio && (
                    <Link href={`/negocio/${agendamento.negocio.id_negocio}`} className="flex items-center gap-2 font-bold hover:text-cyan-700 dark:hover:text-cyan-300">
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
                        className="press inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-black text-white transition hover:bg-emerald-700 disabled:opacity-60"
                      >
                        <Check size={16} aria-hidden="true" /> Confirmar
                      </button>
                    )}
                    {podeRecusar && (
                      <button
                        type="button"
                        onClick={() => alterarStatus(agendamento.id_agendamento, "recusado")}
                        disabled={ocupado}
                        className="press inline-flex min-h-11 items-center gap-2 rounded-xl border border-red-200 px-4 text-sm font-black text-red-700 transition hover:bg-red-50 disabled:opacity-60 dark:border-red-900/50 dark:text-red-300 dark:hover:bg-red-950/30"
                      >
                        <X size={16} aria-hidden="true" /> Recusar
                      </button>
                    )}
                    {podeConcluir && (
                      <button
                        type="button"
                        onClick={() => alterarStatus(agendamento.id_agendamento, "concluido")}
                        disabled={ocupado}
                        className="press inline-flex min-h-11 items-center gap-2 rounded-xl bg-cyan-700 px-4 text-sm font-black text-white transition hover:bg-cyan-800 disabled:opacity-60"
                      >
                        <CheckCircle2 size={16} aria-hidden="true" /> Concluir
                      </button>
                    )}
                    {podeCancelar && (
                      <button
                        type="button"
                        onClick={() => alterarStatus(agendamento.id_agendamento, "cancelado")}
                        disabled={ocupado}
                        className="press inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 px-4 text-sm font-black text-slate-700 transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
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
