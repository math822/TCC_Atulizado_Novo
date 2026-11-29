"use client"

import { useEffect, useState, use } from "react"
import Navbar from "../../../components/Navbar"
import Footer from "../../../components/Footer"
import { categoriaPermiteAgendamento } from "../../lib/agendamento"
import GaleriaNegocio from "../../../components/GaleriaNegocio"
import ConfigurarDisponibilidade from "../../../components/ConfigurarDisponibilidade"

const campo =
  "w-full rounded-2xl border border-cyan-900/10 bg-slate-50/90 p-4 min-h-12 font-medium text-slate-900 outline-none transition focus:border-cyan-600 focus:bg-white dark:border-cyan-300/10 dark:bg-slate-800 dark:text-white"

export default function EditarNegocioPage({
  params
}: {
  params: Promise<{ id: string }>
}) {

  const { id } = use(params)

  const [carregando, setCarregando] = useState(true)
  const [carregandoCategorias, setCarregandoCategorias] = useState(true)
  const [salvando, setSalvando] = useState(false)

  const [nome, setNome] = useState("")
  const [descricao, setDescricao] = useState("")
  const [telefone, setTelefone] = useState("")
  const [horario, setHorario] = useState("")
  const [chavePix, setChavePix] = useState("")
  const [categorias, setCategorias] = useState<any[]>([])
  const [idCategoria, setIdCategoria] = useState("")
  const [agendamentoAtivo, setAgendamentoAtivo] = useState(false)
  const [disponibilidades, setDisponibilidades] = useState<any[]>([])

  const categoriaSelecionada = categorias.find((categoria) => categoria.id_categoria === idCategoria)
  const permiteAgendamento = categoriaPermiteAgendamento(categoriaSelecionada?.nome)

  const [rua, setRua] = useState("")
  const [numero, setNumero] = useState("")
  const [bairro, setBairro] = useState("")
  const [cidade, setCidade] = useState("")
  const [estado, setEstado] = useState("")
  const [cep, setCep] = useState("")

  const [fotos, setFotos] = useState<any[]>([])
  const [latitude, setLatitude] = useState<number | null>(null)
  const [longitude, setLongitude] = useState<number | null>(null)
  const [buscandoMapa, setBuscandoMapa] = useState(false)
  const [mensagemMapa, setMensagemMapa] = useState("")

  const [mensagem, setMensagem] = useState("")

  async function buscarCategorias() {
    try {
      const resposta = await fetch("/api/categorias")
      const dados = await resposta.json()
      if (resposta.ok) setCategorias(dados)
    } catch (error) {
      console.log(error)
    } finally {
      setCarregandoCategorias(false)
    }
  }

  useEffect(() => {

    async function buscarNegocio() {

      try {

        const resposta = await fetch(`/api/negocios/${id}`)
        const dados = await resposta.json()

        if (resposta.ok) {

          setNome(dados.nome || "")
          setDescricao(dados.descricao || "")
          setTelefone(dados.telefone || "")
          setHorario(dados.horario_funcionamento || "")
          setChavePix(dados.chave_pix || "")
          setIdCategoria(dados.id_categoria || dados.categoria?.id_categoria || "")
          setFotos(dados.fotos || [])
          setDisponibilidades(dados.disponibilidades || [])
          setAgendamentoAtivo(Boolean(dados.agendamento_ativo) && categoriaPermiteAgendamento(dados.categoria?.nome))

          if (dados.categoria?.id_categoria) {
            setCategorias((atuais) =>
              atuais.some((categoria) => categoria.id_categoria === dados.categoria.id_categoria)
                ? atuais
                : [...atuais, dados.categoria]
            )
          }

          if (dados.endereco) {

            setRua(dados.endereco.rua || "")
            setNumero(dados.endereco.numero || "")
            setBairro(dados.endereco.bairro || "")
            setCidade(dados.endereco.cidade || "")
            setEstado(dados.endereco.estado || "")
            setCep(dados.endereco.cep || "")
            setLatitude(dados.endereco.latitude ?? null)
            setLongitude(dados.endereco.longitude ?? null)

          }

        }

      } catch (error) {

        console.log(error)

      }

      setCarregando(false)

    }

    buscarNegocio()
    buscarCategorias()

  }, [id])

  async function localizarNoMapa() {
    setBuscandoMapa(true)
    setMensagemMapa("")
    try {
      const resposta = await fetch("/api/geocodificar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rua, numero, bairro, cidade, estado, cep })
      })
      const dados = await resposta.json()
      if (!resposta.ok) throw new Error(dados.error || "Endereço não localizado")
      setLatitude(dados.latitude)
      setLongitude(dados.longitude)
      setMensagemMapa("Localização confirmada no mapa.")
    } catch (error) {
      setMensagemMapa(error instanceof Error ? error.message : "Erro ao localizar endereço")
    } finally {
      setBuscandoMapa(false)
    }
  }

  async function salvarAlteracoes(
    e: React.FormEvent
  ) {

    e.preventDefault()

    setSalvando(true)
    setMensagem("")

    const resposta = await fetch(
      `/api/negocios/${id}`,
      {

        method: "PUT",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({

          nome,
          descricao,
          telefone,
          chave_pix: chavePix,

          horario_funcionamento: horario,
          id_categoria: idCategoria,
          agendamento_ativo: agendamentoAtivo && permiteAgendamento,

          rua,
          numero,
          bairro,
          cidade,
          estado,
          cep,
          latitude,
          longitude

        })

      }
    )

    const dados = await resposta.json()

    if (resposta.ok) {

      setMensagem("Negócio atualizado com sucesso!")

    } else {

      setMensagem(
        dados.error || "Erro ao atualizar negócio"
      )

    }

    setSalvando(false)

  }

  if (carregando) {
    return (
      <main className="flex min-h-screen items-center justify-center text-slate-950 dark:text-white">
        <h1 className="text-4xl font-black text-orange-600">
          Carregando negócio...
        </h1>
      </main>
    )
  }

  return (
    <main className="flex min-h-screen flex-col text-slate-950 dark:text-white">
      <Navbar />

      <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6">
        <div className="future-card overflow-hidden rounded-[40px]">

          <div className="relative overflow-hidden border-b border-cyan-900/10 px-10 py-12 dark:border-cyan-300/10">
            <div className="future-grid pointer-events-none absolute inset-0" />
            <div className="pointer-events-none absolute -right-20 -top-10 h-64 w-64 rounded-full bg-cyan-400/20 blur-3xl" />
            <div className="relative">
              <span className="section-label">● Editar</span>
              <h1 className="mt-3 text-5xl font-black tracking-tight">Editar negócio</h1>
              <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
                Atualize as informações do seu negócio.
              </p>
            </div>
          </div>

          <form onSubmit={salvarAlteracoes} className="space-y-6 p-8 sm:p-10">

            <GaleriaNegocio idNegocio={id} fotosIniciais={fotos} />

            <div>
              <label className="mb-2 block font-bold text-slate-700 dark:text-slate-200" htmlFor="nome">
                Nome
              </label>
              <input
                id="nome" required value={nome} onChange={(e) => setNome(e.target.value)} className={campo} />
            </div>

            <div>
              <label className="mb-2 block font-bold text-slate-700 dark:text-slate-200" htmlFor="categoria">
                Categoria
              </label>
              <select
                id="categoria"
                required
                value={idCategoria}
                onChange={(e) => {
                  const novoId = e.target.value
                  setIdCategoria(novoId)
                  const novaCategoria = categorias.find((categoria) => categoria.id_categoria === novoId)
                  if (!categoriaPermiteAgendamento(novaCategoria?.nome)) setAgendamentoAtivo(false)
                }}
                className={campo}
              >
                <option value="">Selecione uma categoria</option>
                {categorias.map((categoria) => (
                  <option key={categoria.id_categoria} value={categoria.id_categoria}>
                    {categoria.nome}
                  </option>
                ))}
              </select>
            </div>

            {permiteAgendamento && (
              <label className="flex cursor-pointer items-start gap-4 rounded-2xl border border-cyan-900/10 bg-cyan-50/60 p-5 dark:border-cyan-300/10 dark:bg-cyan-950/20">
                <input
                  type="checkbox"
                  checked={agendamentoAtivo}
                  onChange={(e) => setAgendamentoAtivo(e.target.checked)}
                  className="mt-1 h-5 w-5 flex-shrink-0 accent-orange-600"
                />
                <span>
                  <span className="block font-black text-slate-900 dark:text-white">Atendimento com hora marcada</span>
                  <span className="mt-1 block text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Permite que clientes solicitem horários para serviços, reparos, cortes, sob medidas e outros atendimentos.
                  </span>
                </span>
              </label>
            )}

            {permiteAgendamento && agendamentoAtivo && (
              <ConfigurarDisponibilidade idNegocio={id} iniciais={disponibilidades} />
            )}

            <div>
              <label className="mb-2 block font-bold text-slate-700 dark:text-slate-200" htmlFor="descricao">
                Descrição
              </label>
              <textarea
                id="descricao" required value={descricao} onChange={(e) => setDescricao(e.target.value)} className={`${campo} h-40`} />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block font-bold text-slate-700 dark:text-slate-200" htmlFor="telefone">Telefone</label>
                <input id="telefone" required value={telefone} onChange={(e) => setTelefone(e.target.value)} placeholder="Telefone" className={campo} />
              </div>
              <div>
                <label className="mb-2 block font-bold text-slate-700 dark:text-slate-200" htmlFor="chave-pix">Chave Pix</label>
                <input id="chave-pix" value={chavePix} onChange={(e) => setChavePix(e.target.value)} placeholder="Chave Pix" maxLength={120} className={campo} />
              </div>
              <div className="md:col-span-2">
                <label className="mb-2 block font-bold text-slate-700 dark:text-slate-200" htmlFor="horario">Horário de funcionamento</label>
                <input id="horario" value={horario} onChange={(e) => setHorario(e.target.value)} placeholder="Horário" className={campo} />
              </div>
            </div>

            <h2 className="text-3xl font-black text-orange-600">Endereço</h2>

            <div className="grid gap-5 md:grid-cols-2">
              <input required aria-label="Rua" value={rua} onChange={(e) => setRua(e.target.value)} placeholder="Rua" className={campo} />
              <input required aria-label="Número" value={numero} onChange={(e) => setNumero(e.target.value)} placeholder="Número" className={campo} />
              <input required aria-label="Bairro" value={bairro} onChange={(e) => setBairro(e.target.value)} placeholder="Bairro" className={campo} />
              <input required aria-label="Cidade" value={cidade} onChange={(e) => setCidade(e.target.value)} placeholder="Cidade" className={campo} />
              <input required aria-label="Estado" value={estado} onChange={(e) => setEstado(e.target.value)} placeholder="Estado" className={campo} />
              <input required aria-label="CEP" value={cep} onChange={(e) => setCep(e.target.value)} placeholder="CEP" className={campo} />
            </div>

            <div className="rounded-2xl border border-cyan-900/10 bg-cyan-50/60 p-5 dark:border-cyan-300/10 dark:bg-cyan-950/20">
              <button
                type="button"
                onClick={localizarNoMapa}
                disabled={buscandoMapa || !rua || !cidade}
                className="press rounded-2xl bg-cyan-700 px-5 py-3 font-black text-white transition hover:bg-cyan-800 disabled:opacity-50"
              >
                {buscandoMapa ? "Localizando..." : "Atualizar localização no mapa"}
              </button>
              <p className="mt-3 text-sm font-bold text-slate-600 dark:text-slate-300">
                {mensagemMapa || (latitude && longitude ? `${latitude.toFixed(6)}, ${longitude.toFixed(6)}` : "Localize o endereço para exibir o mapa interativo na página do negócio.")}
              </p>
            </div>

            <button
              disabled={salvando || carregandoCategorias}
              className="press w-full rounded-2xl bg-orange-600 py-5 text-xl font-black text-white shadow-xl shadow-orange-600/20 transition hover:bg-orange-700 disabled:bg-gray-400"
            >
              {salvando ? "Salvando..." : carregandoCategorias ? "Carregando categorias..." : "Salvar alterações"}
            </button>

            {mensagem && (
              <p className="text-center font-bold text-orange-700">{mensagem}</p>
            )}

          </form>
        </div>
      </div>

      <Footer />
    </main>
  )
}