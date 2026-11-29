"use client"

import Link from "next/link"
import { AlertTriangle, ArrowRight, Heart, LogOut, MessageCircle, Trash2 } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import toast from "react-hot-toast"
import Navbar from "../../components/Navbar"
import Footer from "../../components/Footer"

export default function PerfilPage() {
    const [usuario, setUsuario] = useState<any>(null)

    const [nome, setNome] = useState("")
    const [email, setEmail] = useState("")
    const [senhaAtual, setSenhaAtual] = useState("")
    const [novaSenha, setNovaSenha] = useState("")
    const [imagem, setImagem] = useState<File | null>(null)

    const [negocios, setNegocios] = useState<any[]>([])
    const [favoritos, setFavoritos] = useState<any[]>([])
    const [editarAberto, setEditarAberto] = useState(false)
    const [carregando, setCarregando] = useState(false)

    // Estados para o processo de exclusão de conta
    const [mostrarModalDelete, setMostrarModalDelete] = useState(false)
    const [deletando, setDeletando] = useState(false)
    const modalDeleteRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const salvo = localStorage.getItem("usuario")

        if (!salvo) {
            window.location.href = "/login"
            return
        }

        const usuarioLogado = JSON.parse(salvo)

        setUsuario(usuarioLogado)
        setNome(usuarioLogado.nome)
        setEmail(usuarioLogado.email)

        buscarNegocios(usuarioLogado.id_usuario)
        buscarFavoritos(usuarioLogado.id_usuario)
    }, [])

    useEffect(() => {
        if (!mostrarModalDelete) return

        const focoAnterior = document.activeElement as HTMLElement | null
        const modal = modalDeleteRef.current
        const focaveis = modal?.querySelectorAll<HTMLElement>('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')
        focaveis?.[0]?.focus()

        function aoTeclar(evento: KeyboardEvent) {
            if (evento.key === "Escape" && !deletando) {
                setMostrarModalDelete(false)
                return
            }

            if (evento.key !== "Tab" || !focaveis?.length) return

            const primeiro = focaveis[0]
            const ultimo = focaveis[focaveis.length - 1]

            if (evento.shiftKey && document.activeElement === primeiro) {
                evento.preventDefault()
                ultimo.focus()
            } else if (!evento.shiftKey && document.activeElement === ultimo) {
                evento.preventDefault()
                primeiro.focus()
            }
        }

        document.addEventListener("keydown", aoTeclar)
        return () => {
            document.removeEventListener("keydown", aoTeclar)
            focoAnterior?.focus()
        }
    }, [mostrarModalDelete, deletando])

    async function buscarNegocios(id_usuario: string) {
        const resposta = await fetch("/api/meus-negocios", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ id_usuario })
        })

        const dados = await resposta.json()

        if (resposta.ok) {
            setNegocios(dados)
        }
    }

    async function buscarFavoritos(id_usuario: string) {
        const resposta = await fetch(`/api/favoritos?id_usuario=${id_usuario}`)
        const dados = await resposta.json()

        if (resposta.ok) {
            setFavoritos(dados)
        }
    }

    async function uploadImagem() {
        if (!imagem) return ""

        const formData = new FormData()
        formData.append("arquivo", imagem)

        const resposta = await fetch("/api/upload", {
            method: "POST",
            body: formData
        })

        const dados = await resposta.json()

        if (resposta.ok) {
            return dados.url
        }

        return ""
    }

    async function salvarPerfil(e: React.FormEvent) {
        e.preventDefault()
        setCarregando(true)

        try {
            const fotoPerfil = await uploadImagem()

            const resposta = await fetch("/api/perfil", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    id_usuario: usuario.id_usuario,
                    nome,
                    email,
                    senhaAtual,
                    novaSenha,
                    foto_perfil: fotoPerfil
                })
            })

            const dados = await resposta.json()

            if (!resposta.ok) {
                toast.error(dados.error || "Erro ao atualizar perfil")
                setCarregando(false)
                return
            }

            localStorage.setItem("usuario", JSON.stringify(dados.usuario))
            setUsuario(dados.usuario)
            setImagem(null)
            setSenhaAtual("")
            setNovaSenha("")
            setEditarAberto(false)

            toast.success("Perfil atualizado com sucesso!")
        } catch (error) {
            toast.error("Erro de conexão")
        }

        setCarregando(false)
    }

    // Função de Logout
    async function sairDaConta() {
        await fetch("/api/auth/logout", { method: "POST" })
        localStorage.removeItem("usuario")
        toast.success("Sessão encerrada!")
        window.location.href = "/login"
    }

    // Função para Excluir Conta
    async function apagarConta() {
        if (!usuario?.id_usuario) return
        setDeletando(true)

        try {
            const resposta = await fetch(`/api/perfil?id=${usuario.id_usuario}`, {
                method: "DELETE"
            })

            const dados = await resposta.json()

            if (!resposta.ok) {
                toast.error(dados.error || "Erro ao excluir conta")
                setDeletando(false)
                return
            }

            localStorage.removeItem("usuario")
            toast.success("Conta excluída com sucesso.")
            window.location.href = "/"
        } catch (error) {
            toast.error("Erro de conexão ao excluir conta")
            setDeletando(false)
        }
    }

    if (!usuario) return null

    return (
        <main className="flex min-h-screen flex-col text-slate-950 transition-colors dark:text-white">
            <Navbar />

            <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6">

                <section className="future-card ui-card overflow-hidden rounded-[45px]">
                    <div className="animate-gradient relative overflow-hidden bg-gradient-to-br from-slate-950 via-cyan-950 to-slate-900 px-10 py-14 text-white">
                        <div className="pointer-events-none absolute -right-20 -top-10 h-72 w-72 rounded-full bg-orange-400/20 blur-3xl" />

                        <div className="relative flex flex-col items-center gap-10 lg:flex-row">

                            <div className="flex h-40 w-40 items-center justify-center overflow-hidden rounded-full border-4 border-white/30 bg-white/15 shadow-2xl">
                                {usuario.foto_perfil ? (
                                    <img
                                        src={usuario.foto_perfil}
                                        alt={usuario.nome}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <span className="text-7xl font-black">
                                        {usuario.nome?.charAt(0).toUpperCase()}
                                    </span>
                                )}
                            </div>

                            <div className="flex-1 text-center lg:text-left">
                                <p className="ui-chip mb-4 inline-block border-white/20 bg-white/15 capitalize text-white shadow-none">
                                    {usuario.tipo}
                                </p>

                                <h1 className="text-5xl font-black">
                                    {usuario.nome}
                                </h1>

                                <p className="mt-3 text-xl text-slate-300">
                                    {usuario.email}
                                </p>

                                <div className="mt-8 flex flex-wrap justify-center gap-4 lg:justify-start">
                                    <button
                                        type="button"
                                        onClick={() => setEditarAberto(!editarAberto)}
                                        aria-expanded={editarAberto}
                                        aria-controls={editarAberto ? "editar-dados-conta" : undefined}
                                        className="ui-button ui-button-primary"
                                    >
                                        {editarAberto ? "Fechar edição" : "Editar perfil"}
                                    </button>

                                    {usuario.tipo === "empreendedor" && (
                                        <Link
                                            href="/dashboard"
                                            className="ui-button ui-button-secondary"
                                        >
                                            Dashboard
                                        </Link>
                                    )}

                                    {usuario.tipo === "cliente" && (
                                        <Link
                                            href="/meus-agendamentos"
                                            className="ui-button ui-button-secondary"
                                        >
                                            Meus agendamentos
                                        </Link>
                                    )}

                                    {usuario.tipo === "empreendedor" && (
                                        <Link
                                            href="/dashboard/agendamentos"
                                            className="ui-button ui-button-secondary"
                                        >
                                            Agenda de atendimentos
                                        </Link>
                                    )}

                                    <Link
                                        href="/mensagens"
                                        className="ui-button ui-button-secondary"
                                    >
                                        <MessageCircle size={18} aria-hidden="true" />
                                        Mensagens
                                    </Link>

                                    <button
                                        type="button"
                                        onClick={sairDaConta}
                                        className="ui-button ui-button-danger"
                                    >
                                        <LogOut size={18} aria-hidden="true" />
                                        Sair
                                    </button>
                                </div>
                            </div>

                        </div>
                    </div>

                    <div className="grid gap-6 p-8 md:grid-cols-3">
                        <div className="ui-card rounded-3xl bg-cyan-500/10 p-6">
                            <p className="font-bold text-slate-600 dark:text-slate-300">
                                Meus negócios
                            </p>
                            <h2 className="mt-2 text-5xl font-black text-orange-700 dark:text-orange-300">
                                {negocios.length}
                            </h2>
                        </div>

                        <div className="ui-card rounded-3xl bg-cyan-500/10 p-6">
                            <p className="font-bold text-slate-600 dark:text-slate-300">
                                Favoritos
                            </p>
                            <h2 className="mt-2 text-5xl font-black text-red-600 dark:text-red-300">
                                {favoritos.length}
                            </h2>
                        </div>

                        <div className="ui-card rounded-3xl bg-cyan-500/10 p-6">
                            <p className="font-bold text-slate-600 dark:text-slate-300">
                                Status da conta
                            </p>
                            <h2 className="mt-3 text-3xl font-black text-green-700 dark:text-green-300">
                                Ativa
                            </h2>
                        </div>
                    </div>
                </section>

                {/* FORMULÁRIO DE EDIÇÃO + ZONA DE PERIGO */}
                {editarAberto && (
                    <section id="editar-dados-conta" className="future-card ui-card mt-8 space-y-12 rounded-[40px] p-10">
                        <div>
                            <h2 className="text-4xl font-black text-orange-700 dark:text-orange-300 mb-8">
                                Editar dados da conta
                            </h2>

                            <form onSubmit={salvarPerfil} className="space-y-6" aria-busy={carregando}>

                                <div>
                                    <label className="ui-label" htmlFor="foto-de-perfil">
                                        Foto de perfil
                                    </label>
                                        <input
                                          id="foto-de-perfil"
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => setImagem(e.target.files?.[0] || null)}
                                        className="ui-file-input mt-2"
                                    />

                                    {imagem && (
                                        <p role="status" className="ui-help mt-2 font-bold text-orange-700 dark:text-orange-300">
                                            Imagem selecionada: {imagem.name}
                                        </p>
                                    )}
                                </div>

                                <div className="grid md:grid-cols-2 gap-5">
                                    <div>
                                        <label className="ui-label" htmlFor="nome">
                                            Nome
                                        </label>
                                            <input
                                              id="nome"
                                          required
                                            value={nome}
                                            onChange={(e) => setNome(e.target.value)}
                                            className="ui-input mt-2"
                                        />
                                    </div>

                                    <div>
                                        <label className="ui-label" htmlFor="email">
                                            Email
                                        </label>
                                            <input
                                              id="email"
                                          required
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="ui-input mt-2"
                                        />
                                    </div>
                                </div>

                                <div className="grid md:grid-cols-2 gap-5">
                                    <div>
                                        <label className="ui-label" htmlFor="senha-atual">
                                            Senha atual
                                        </label>
                                            <input
                                              id="senha-atual"
                                            type="password"
                                            value={senhaAtual}
                                            onChange={(e) => setSenhaAtual(e.target.value)}
                                            placeholder="Somente se for trocar senha"
                                            className="ui-input mt-2"
                                        />
                                    </div>

                                    <div>
                                        <label className="ui-label" htmlFor="nova-senha">
                                            Nova senha
                                        </label>
                                            <input
                                              id="nova-senha"
                                            type="password"
                                            value={novaSenha}
                                            onChange={(e) => setNovaSenha(e.target.value)}
                                            placeholder="Nova senha"
                                            className="ui-input mt-2"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={carregando}
                                    className="ui-button ui-button-primary ui-button-lg ui-button-block"
                                    aria-busy={carregando}
                                >
                                    {carregando && <span className="ui-spinner" aria-hidden="true" />}
                                    {carregando ? "Salvando..." : "Salvar alterações"}
                                </button>

                            </form>
                        </div>

                        {/* ZONA DE PERIGO */}
                        <div className="border-t border-gray-100 dark:border-slate-800 pt-8">
                            <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-3xl p-6">
                                <h3 className="text-2xl font-black text-red-600 dark:text-red-400">
                                    Zona de Perigo
                                </h3>
                                <p className="text-gray-600 dark:text-gray-300 text-sm mt-2 font-semibold">
                                    Ao apagar sua conta, todos os seus dados, anúncios e favoritos cadastrados serão permanentemente excluídos.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setMostrarModalDelete(true)}
                                    className="ui-button ui-button-danger mt-6"
                                >
                                    <Trash2 size={18} aria-hidden="true" />
                                    Excluir minha conta
                                </button>
                            </div>
                        </div>
                    </section>
                )}

                <section className="grid lg:grid-cols-2 gap-8 mt-8">

                    <div className="future-card ui-card rounded-[40px] p-8">
                        <h2 className="text-4xl font-black text-gray-900 dark:text-white mb-8">
                            Meus negócios
                        </h2>

                        {negocios.length === 0 && (
                            <p className="text-gray-500 dark:text-gray-300">
                                Nenhum negócio cadastrado.
                            </p>
                        )}

                        <div className="space-y-5">
                            {negocios.map((negocio) => (
                                <div
                                    key={negocio.id_negocio}
                                    className="ui-card rounded-3xl p-6"
                                >
                                    <h3 className="text-2xl font-black text-gray-900 dark:text-white">
                                        {negocio.nome}
                                    </h3>

                                    <p className="text-gray-500 dark:text-gray-300 mt-2">
                                        {negocio.descricao || "Sem descrição"}
                                    </p>

                                    <Link
                                        href={`/negocio/${negocio.id_negocio}`}
                                        className="ui-button ui-button-primary ui-button-sm ui-link-action mt-5"
                                    >
                                        Ver negócio
                                        <ArrowRight size={16} aria-hidden="true" />
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="future-card ui-card rounded-[40px] p-8">
                        <h2 className="mb-8 flex items-center gap-3 text-4xl font-black text-red-600 dark:text-red-300">
                            <Heart size={30} aria-hidden="true" />
                            Favoritos
                        </h2>

                        {favoritos.length === 0 && (
                            <p className="text-gray-500 dark:text-gray-300">
                                Nenhum favorito salvo.
                            </p>
                        )}

                        <div className="space-y-5">
                            {favoritos.map((favorito) => (
                                <div
                                    key={favorito.id_favorito}
                                    className="ui-card overflow-hidden rounded-3xl"
                                >
                                    <div className="h-44 overflow-hidden">
                                        {favorito.negocio?.fotos?.length > 0 ? (
                                            <img
                                                src={favorito.negocio.fotos[0].url}
                                                alt={favorito.negocio.nome}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center bg-gradient-to-br from-orange-300 to-orange-500 text-white">
                                                <Heart size={56} aria-hidden="true" />
                                            </div>
                                        )}
                                    </div>

                                    <div className="p-5">
                                        <h3 className="text-2xl font-black text-gray-900 dark:text-white">
                                            {favorito.negocio?.nome}
                                        </h3>

                                        <p className="text-gray-500 dark:text-gray-300 mt-2">
                                            {favorito.negocio?.descricao || "Sem descrição"}
                                        </p>

                                        <Link
                                            href={`/negocio/${favorito.negocio?.id_negocio}`}
                                            className="ui-button ui-button-danger ui-button-sm ui-link-action mt-5"
                                        >
                                            Ver favorito
                                            <ArrowRight size={16} aria-hidden="true" />
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                </section>

            </div>

            {/* MODAL DE CONFIRMAÇÃO DE EXCLUSÃO */}
            {mostrarModalDelete && (
                <div className="ui-backdrop fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div
                        ref={modalDeleteRef}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="modal-excluir-titulo"
                        aria-describedby="modal-excluir-texto"
                        tabIndex={-1}
                        aria-busy={deletando}
                        className="ui-modal w-full max-w-md rounded-[35px] p-8 text-center"
                    >
                        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-900/30">
                            <AlertTriangle size={38} aria-hidden="true" />
                        </div>

                        <h3 id="modal-excluir-titulo" className="text-3xl font-black text-gray-900 dark:text-white">
                            Excluir conta?
                        </h3>

                        <p id="modal-excluir-texto" className="text-gray-500 dark:text-gray-300 font-semibold text-base mt-3">
                            Tem certeza de que deseja apagar a conta de <strong className="text-gray-800 dark:text-white">{usuario?.nome}</strong>? Esta ação é irreversível.
                        </p>

                        <div className="mt-8 flex gap-4">
                            <button
                                type="button"
                                onClick={() => setMostrarModalDelete(false)}
                                disabled={deletando}
                                className="ui-button ui-button-secondary flex-1"
                            >
                                Cancelar
                            </button>

                            <button
                                type="button"
                                onClick={apagarConta}
                                disabled={deletando}
                                className="ui-button ui-button-danger flex-1"
                                aria-busy={deletando}
                            >
                                {deletando && <span className="ui-spinner" aria-hidden="true" />}
                                {deletando ? "Excluindo..." : "Sim, excluir"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <Footer />
        </main>
    )
}