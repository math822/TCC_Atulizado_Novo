"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { ArrowLeft, Eye, EyeOff, Heart, LockKeyhole, MessageCircle, ShoppingBag, Store, UserRound } from "lucide-react"
import toast from "react-hot-toast"
import Navbar from "../../components/Navbar"
import { destinoInternoSeguro } from "../lib/redirect"

export default function Cadastro() {
    const [nome, setNome] = useState("")
    const [email, setEmail] = useState("")
    const [telefone, setTelefone] = useState("")
    const [senha, setSenha] = useState("")
    const [cnpj, setCnpj] = useState("")
    const [aceite, setAceite] = useState(false)

    const [verSenha, setVerSenha] = useState(false)
    const [tipo, setTipo] = useState("cliente")
    const [redirect, setRedirect] = useState("")
    const [carregando, setCarregando] = useState(false)

    // Google
    const [mostrarEscolhaGoogle, setMostrarEscolhaGoogle] = useState(false)
    const [tipoGoogle, setTipoGoogle] = useState("cliente")
    const [carregandoGoogle, setCarregandoGoogle] = useState(false)
    const modalGoogleRef = useRef<HTMLDivElement>(null)

    // Dentro do app Android o OAuth do Google não funciona, então não oferecemos o botão.
    const [emApp, setEmApp] = useState(false)
    useEffect(() => {
        const capacitor = (window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor
        if (capacitor?.isNativePlatform?.()) setEmApp(true)

        const parametros = new URLSearchParams(window.location.search)
        setRedirect(destinoInternoSeguro(parametros.get("redirect")) || "")
        if (parametros.get("tipo") === "empreendedor") setTipo("empreendedor")
    }, [])

    useEffect(() => {
        if (!mostrarEscolhaGoogle) return

        const focoAnterior = document.activeElement as HTMLElement | null
        const modal = modalGoogleRef.current
        const focaveis = modal?.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
        focaveis?.[0]?.focus()

        function aoTeclar(evento: KeyboardEvent) {
            if (evento.key === "Escape" && !carregandoGoogle) {
                setMostrarEscolhaGoogle(false)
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
    }, [mostrarEscolhaGoogle, carregandoGoogle])

    function formatarCNPJ(valor: string) {
        const numeros = valor.replace(/\D/g, "").slice(0, 14)

        if (numeros.length <= 2) {
            return numeros
        }

        if (numeros.length <= 5) {
            return `${numeros.slice(0, 2)}.${numeros.slice(2)}`
        }

        if (numeros.length <= 8) {
            return `${numeros.slice(0, 2)}.${numeros.slice(2, 5)}.${numeros.slice(5)}`
        }

        if (numeros.length <= 12) {
            return `${numeros.slice(0, 2)}.${numeros.slice(2, 5)}.${numeros.slice(5, 8)}/${numeros.slice(8)}`
        }

        return `${numeros.slice(0, 2)}.${numeros.slice(2, 5)}.${numeros.slice(5, 8)}/${numeros.slice(8, 12)}-${numeros.slice(12, 14)}`
    }

    function alterarTipo(novoTipo: string) {
        setTipo(novoTipo)

        if (novoTipo !== "empreendedor") {
            setCnpj("")
        }
    }

    async function cadastrar(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()

        if (!aceite) {
            toast.error("Aceite os Termos de Uso e a Política de Privacidade para continuar.")
            return
        }

        if (![10, 11].includes(telefone.replace(/\D/g, "").length)) {
            toast.error("Informe um telefone válido com DDD.")
            return
        }

        if (tipo === "empreendedor") {
            const cnpjNumeros = cnpj.replace(/\D/g, "")

            if (cnpjNumeros.length !== 14) {
                toast.error("Informe um CNPJ válido com 14 dígitos.")
                return
            }
        }

        setCarregando(true)

        try {
            const cnpjNumeros = cnpj.replace(/\D/g, "")

            const resposta = await fetch("/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    nome,
                    email: email.trim(),
                    telefone,
                    senha,
                    tipo,
                    cnpj: tipo === "empreendedor" ? cnpjNumeros : null,
                    aceite_termos: aceite,
                    aceite_privacidade: aceite,
                }),
            })

            const dados = await resposta.json()

            if (!resposta.ok) {
                toast.error(dados.error || "Erro ao criar conta")
                setCarregando(false)
                return
            }

            if (dados.usuario) {
                localStorage.setItem(
                    "usuario",
                    JSON.stringify(dados.usuario)
                )
            }

            toast.success(
                tipo === "empreendedor"
                    ? "Conta de empreendedor criada com sucesso!"
                    : "Conta criada com sucesso!"
            )

            setTimeout(() => {
                window.location.href = redirect
                    || (tipo === "empreendedor" ? "/dashboard" : "/login")
            }, 1000)
        } catch {
            toast.error("Erro de conexão")
            setCarregando(false)
        }
    }

    function cadastrarComGoogle() {
        setMostrarEscolhaGoogle(true)
    }

    function continuarComGoogle() {
        setCarregandoGoogle(true)

        window.location.href = `/api/auth/google?origem=cadastro&tipo=${tipoGoogle}&consentimento=1${redirect ? `&redirect=${encodeURIComponent(redirect)}` : ""}`
    }

    return (
        <main className="relative flex min-h-screen flex-col text-slate-950 dark:text-white">
            <Navbar />

            <div className="flex flex-1 items-center justify-center px-6 py-12">
            <div className="future-surface grid w-full max-w-6xl overflow-hidden rounded-[40px] lg:grid-cols-2">

                {/* LADO ESQUERDO */}
                <div className="animate-gradient hidden flex-col justify-center bg-gradient-to-br from-slate-950 via-cyan-950 to-slate-900 p-14 text-white lg:flex">

                    <span className="section-label w-fit">● Novo por aqui</span>

                    <h1 className="mt-6 text-6xl font-black leading-tight">
                        Crie sua conta na Vendinha
                    </h1>

                    <p className="mt-6 text-xl leading-relaxed text-slate-300">
                        Entre para a comunidade de clientes e empreendedores locais da sua região.
                    </p>

                    <div className="mt-10 grid gap-4">

                        <div className="flex items-center gap-4 rounded-3xl border border-white/10 bg-white/10 p-5 font-bold backdrop-blur">
                            <ShoppingBag size={22} className="text-orange-300" aria-hidden="true" />
                            Encontre negócios perto de você
                        </div>

                        <div className="flex items-center gap-4 rounded-3xl border border-white/10 bg-white/10 p-5 font-bold backdrop-blur">
                            <Heart size={22} className="text-orange-300" aria-hidden="true" />
                            Salve seus favoritos
                        </div>

                        <div className="flex items-center gap-4 rounded-3xl border border-white/10 bg-white/10 p-5 font-bold backdrop-blur">
                            <MessageCircle size={22} className="text-cyan-300" aria-hidden="true" />
                            Converse com vendedores
                        </div>

                        <div className="flex items-center gap-4 rounded-3xl border border-white/10 bg-white/10 p-5 font-bold backdrop-blur">
                            <Store size={22} className="text-cyan-300" aria-hidden="true" />
                            Cadastre seu empreendimento
                        </div>

                    </div>
                </div>

                {/* LADO DIREITO */}
                <div className="bg-white p-10 dark:bg-slate-900 lg:p-16">

                    <span className="section-label lg:hidden">● Criar conta</span>

                    <h2 className="mt-4 text-5xl font-black">
                        Criar conta
                    </h2>

                    <p className="mt-4 text-slate-600 dark:text-slate-300">
                        Crie sua conta rapidamente e comece a usar a plataforma.
                    </p>

                    {/* GOOGLE (só no navegador; no app Android não funciona) */}
                    {!emApp && (
                    <button
                        type="button"
                        onClick={cadastrarComGoogle}
                        disabled={!aceite}
                        className="ui-button ui-button-secondary ui-button-block ui-button-lg mt-8"
                    >
                        <svg
                            width="21"
                            height="21"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                        >
                            <path
                                fill="#4285F4"
                                d="M21.35 12.23c0-.79-.07-1.55-.22-2.27H12v4.3h5.22a4.47 4.47 0 0 1-1.94 2.93v2.43h3.14c1.84-1.69 2.93-4.18 2.93-7.39Z"
                            />
                            <path
                                fill="#34A853"
                                d="M12 21.77c2.63 0 4.84-.87 6.45-2.35l-3.14-2.43c-.87.58-1.98.93-3.31.93-2.54 0-4.69-1.72-5.46-4.03H3.3v2.51A9.74 9.74 0 0 0 12 21.77Z"
                            />
                            <path
                                fill="#FBBC05"
                                d="M6.54 13.89A5.86 5.86 0 0 1 6.23 12c0-.66.11-1.3.31-1.89V7.6H3.3A9.76 9.76 0 0 0 2.25 12c0 1.57.38 3.06 1.05 4.4l3.24-2.51Z"
                            />
                            <path
                                fill="#EA4335"
                                d="M12 6.08c1.43 0 2.71.49 3.72 1.45l2.79-2.79C16.84 3.17 14.63 2.23 12 2.23a9.74 9.74 0 0 0-8.7 5.37l3.24 2.51C7.31 7.8 9.46 6.08 12 6.08Z"
                            />
                        </svg>

                        Criar conta com Google
                    </button>
                    )}

                    {/* DIVISOR */}
                    <div className="flex items-center gap-4 my-7">

                        <div className="h-px bg-slate-200 dark:bg-slate-700 flex-1" />

                        <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                            ou cadastre com email
                        </span>

                        <div className="h-px bg-slate-200 dark:bg-slate-700 flex-1" />

                    </div>

                    {/* FORMULÁRIO */}
                    <form onSubmit={cadastrar} className="space-y-5">
                        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Todos os campos são obrigatórios. O CNPJ é exigido apenas para empreendedores.</p>

                        {/* NOME */}
                        <div>

                            <label
                                htmlFor="nome"
                                className="ui-label"
                            >
                                Nome completo
                            </label>

                            <input
                                id="nome"
                                required
                                autoComplete="name"
                                value={nome}
                                onChange={(e) => setNome(e.target.value)}
                                placeholder="Digite seu nome"
                                className="ui-input mt-2 font-medium"
                            />

                        </div>

                        {/* EMAIL */}
                        <div>

                            <label
                                htmlFor="email"
                                className="ui-label"
                            >
                                Email
                            </label>

                            <input
                                id="email"
                                required
                                type="email"
                                autoComplete="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Digite seu email"
                                className="ui-input mt-2 font-medium"
                            />

                        </div>

                        {/* TELEFONE */}
                        <div>

                            <label
                                htmlFor="telefone"
                                className="ui-label"
                            >
                                Telefone
                            </label>

                            <input
                                id="telefone"
                                required
                                type="tel"
                                autoComplete="tel"
                                value={telefone}
                                onChange={(e) => setTelefone(e.target.value)}
                                placeholder="(19) 99999-9999"
                                className="ui-input mt-2 font-medium"
                            />

                        </div>

                        {/* TIPO */}
                        <div>

                            <label
                                htmlFor="tipo"
                                className="ui-label"
                            >
                                Tipo de conta
                            </label>

                            <select
                                id="tipo"
                                value={tipo}
                                onChange={(e) => alterarTipo(e.target.value)}
                                className="ui-select mt-2 font-medium"
                            >
                                <option value="cliente">
                                    Cliente
                                </option>

                                <option value="empreendedor">
                                    Empreendedor
                                </option>
                            </select>

                        </div>

                        {/* CNPJ - SOMENTE EMPREENDEDOR */}
                        {tipo === "empreendedor" && (
                            <div>

                                <label
                                    htmlFor="cnpj"
                                    className="ui-label"
                                >
                                    CNPJ
                                </label>

                                <input
                                    id="cnpj"
                                    required
                                    type="text"
                                    inputMode="numeric"
                                    autoComplete="off"
                                    maxLength={18}
                                    value={cnpj}
                                    onChange={(e) =>
                                        setCnpj(formatarCNPJ(e.target.value))
                                    }
                                    placeholder="00.000.000/0000-00"
                                    className="ui-input mt-2 font-medium"
                                />

                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                                    Informe o CNPJ da sua empresa.
                                </p>

                            </div>
                        )}

                        {/* SENHA */}
                        <div>

                            <label
                                htmlFor="senha"
                                className="ui-label"
                            >
                                Senha
                            </label>

                            <div className="relative">

                                <input
                                    id="senha"
                                    required
                                    minLength={8}
                                    type={verSenha ? "text" : "password"}
                                    autoComplete="new-password"
                                    value={senha}
                                    onChange={(e) => setSenha(e.target.value)}
                                    placeholder="Crie uma senha"
                                    className="ui-input mt-2 pr-24 font-medium"
                                />

                                <button
                                    type="button"
                                    onClick={() => setVerSenha(!verSenha)}
                                    aria-label={verSenha ? "Ocultar senha" : "Mostrar senha"}
                                    aria-pressed={verSenha}
                                    className="ui-button ui-button-ghost ui-button-sm absolute right-2 top-1/2 -translate-y-1/2 px-3 text-orange-700 hover:bg-orange-50 hover:text-orange-700 dark:text-orange-300 dark:hover:bg-orange-500/10"
                                >
                                    {verSenha ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                                    {verSenha ? "Ocultar" : "Ver"}
                                </button>

                            </div>
                            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Use pelo menos 8 caracteres.</p>

                        </div>

                        <div className="future-surface flex items-start gap-3 rounded-2xl p-4">
                            <input
                                id="aceite-termos"
                                type="checkbox"
                                checked={aceite}
                                onChange={(e) => setAceite(e.target.checked)}
                                required
                                aria-describedby="aceite-termos-texto"
                                className="ui-check mt-1"
                            />
                            <label htmlFor="aceite-termos" id="aceite-termos-texto" className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                                Li e aceito os{" "}
                                <Link href="/termos" target="_blank" className="ui-link-action font-black text-cyan-700 underline dark:text-cyan-300">Termos de Uso</Link>
                                {" "}e a{" "}
                                <Link href="/politica-privacidade" target="_blank" className="ui-link-action font-black text-cyan-700 underline dark:text-cyan-300">Política de Privacidade</Link>.
                            </label>
                        </div>

                        {/* CRIAR CONTA */}
                        <button
                            type="submit"
                            disabled={carregando || !aceite}
                            className="ui-button ui-button-primary ui-button-lg ui-button-block"
                        >
                            {carregando ? <span className="ui-spinner" aria-hidden="true" /> : null}
                            {carregando
                                ? "Criando conta..."
                                : "Criar conta"}
                        </button>

                    </form>

                    {/* LOGIN */}
                    <p className="text-center text-gray-500 dark:text-gray-300 mt-8">

                        Já tem conta?

                        <Link
                            href="/login"
                            className="ui-link-action link-underline ml-2 font-black text-orange-700 hover:text-orange-700 dark:text-orange-300"
                        >
                            Entrar
                        </Link>

                    </p>

                    {/* INÍCIO */}
                    <Link
                        href="/"
                        className="ui-button ui-button-ghost ui-button-sm mx-auto mt-6 flex text-slate-600 dark:text-slate-300"
                    >
                        <ArrowLeft size={16} aria-hidden="true" />
                        Voltar para início
                    </Link>

                </div>
            </div>
            </div>

            {/* MODAL ESCOLHA GOOGLE */}
            {mostrarEscolhaGoogle && (
                <div className="ui-backdrop fixed inset-0 z-[100] flex items-center justify-center px-4">

                    <div
                        ref={modalGoogleRef}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="modal-google-titulo"
                        tabIndex={-1}
                        className="ui-modal w-full max-w-md rounded-[30px] p-8"
                    >

                        <div className="text-center">

                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-100 to-cyan-100 text-orange-700 dark:from-orange-500/15 dark:to-cyan-500/10 dark:text-orange-300">
                                <UserRound size={30} aria-hidden="true" />
                            </div>

                            <h3 id="modal-google-titulo" className="text-3xl font-black text-gray-900 dark:text-white mt-5">
                                Qual tipo de conta?
                            </h3>

                            <p className="text-gray-500 dark:text-gray-300 mt-3">
                                Escolha como você deseja utilizar a plataforma.
                            </p>

                        </div>

                        <div className="grid gap-4 mt-7">

                            {/* CLIENTE */}
                            <button
                                type="button"
                                onClick={() => setTipoGoogle("cliente")}
                                aria-pressed={tipoGoogle === "cliente"}
                                className="ui-choice"
                            >

                                <div className="flex items-center gap-4">

                                    <div className="flex h-12 w-12 flex-none items-center justify-center rounded-2xl bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300">
                                        <UserRound size={23} aria-hidden="true" />
                                    </div>

                                    <div>

                                        <p className="font-black text-gray-900 dark:text-white">
                                            Cliente
                                        </p>

                                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                            Encontrar negócios, produtos e serviços.
                                        </p>

                                    </div>

                                </div>

                            </button>

                            {/* EMPREENDEDOR */}
                            <button
                                type="button"
                                onClick={() => setTipoGoogle("empreendedor")}
                                aria-pressed={tipoGoogle === "empreendedor"}
                                className="ui-choice"
                            >

                                <div className="flex items-center gap-4">

                                    <div className="flex h-12 w-12 flex-none items-center justify-center rounded-2xl bg-cyan-50 text-cyan-800 dark:bg-cyan-500/10 dark:text-cyan-300">
                                        <Store size={23} aria-hidden="true" />
                                    </div>

                                    <div>

                                        <p className="font-black text-gray-900 dark:text-white">
                                            Empreendedor
                                        </p>

                                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                            Divulgar e gerenciar seu negócio.
                                        </p>

                                    </div>

                                </div>

                            </button>

                        </div>

                        {tipoGoogle === "empreendedor" && (
                            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-orange-200 bg-orange-50 p-4 text-orange-800 dark:border-orange-900 dark:bg-orange-950/30 dark:text-orange-200">
                                <LockKeyhole size={20} className="mt-0.5 flex-none" aria-hidden="true" />
                                <p className="text-sm font-bold">O cadastro de empreendedor pelo Google também exigirá um CNPJ.</p>
                            </div>
                        )}

                        <div className="mt-7 flex flex-wrap gap-3">

                            <button
                                type="button"
                                onClick={() => setMostrarEscolhaGoogle(false)}
                                disabled={carregandoGoogle}
                                className="ui-button ui-button-secondary flex-1"
                            >
                                Cancelar
                            </button>

                            <button
                                type="button"
                                onClick={continuarComGoogle}
                                disabled={carregandoGoogle || !aceite}
                                className="ui-button ui-button-primary flex-1"
                            >
                                {carregandoGoogle && <span className="ui-spinner" aria-hidden="true" />}
                                {carregandoGoogle
                                    ? "Abrindo Google..."
                                    : "Continuar"}
                            </button>

                        </div>

                    </div>
                </div>
            )}

        </main>
    )
}