"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import toast from "react-hot-toast"
import Navbar from "../../components/Navbar"
import { destinoInternoSeguro } from "../lib/redirect"

export default function Cadastro() {
    const [nome, setNome] = useState("")
    const [email, setEmail] = useState("")
    const [telefone, setTelefone] = useState("")
    const [senha, setSenha] = useState("")
    const [cnpj, setCnpj] = useState("")

    const [verSenha, setVerSenha] = useState(false)
    const [tipo, setTipo] = useState("cliente")
    const [redirect, setRedirect] = useState("")
    const [carregando, setCarregando] = useState(false)

    // Google
    const [mostrarEscolhaGoogle, setMostrarEscolhaGoogle] = useState(false)
    const [tipoGoogle, setTipoGoogle] = useState("cliente")
    const [carregandoGoogle, setCarregandoGoogle] = useState(false)

    // Dentro do app Android o OAuth do Google não funciona, então não oferecemos o botão.
    const [emApp, setEmApp] = useState(false)
    useEffect(() => {
        const capacitor = (window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor
        if (capacitor?.isNativePlatform?.()) setEmApp(true)

        const parametros = new URLSearchParams(window.location.search)
        setRedirect(destinoInternoSeguro(parametros.get("redirect")) || "")
        if (parametros.get("tipo") === "empreendedor") setTipo("empreendedor")
    }, [])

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

        window.location.href = `/api/auth/google?origem=cadastro&tipo=${tipoGoogle}${redirect ? `&redirect=${encodeURIComponent(redirect)}` : ""}`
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

                        <div className="rounded-3xl bg-white/10 p-5 font-bold backdrop-blur">
                            🛒 Encontre negócios perto de você
                        </div>

                        <div className="rounded-3xl bg-white/10 p-5 font-bold backdrop-blur">
                            ❤️ Salve seus favoritos
                        </div>

                        <div className="rounded-3xl bg-white/10 p-5 font-bold backdrop-blur">
                            💬 Converse com vendedores
                        </div>

                        <div className="rounded-3xl bg-white/10 p-5 font-bold backdrop-blur">
                            🏪 Cadastre seu empreendimento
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
                        className="press mt-8 flex w-full items-center justify-center gap-3 rounded-2xl border border-cyan-900/10 bg-white py-4 font-bold text-slate-800 shadow-sm transition hover:bg-slate-50 dark:border-cyan-300/10 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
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

                        <div className="h-px bg-gray-200 flex-1" />

                        <span className="text-sm text-gray-400 font-medium">
                            ou cadastre com email
                        </span>

                        <div className="h-px bg-gray-200 flex-1" />

                    </div>

                    {/* FORMULÁRIO */}
                    <form onSubmit={cadastrar} className="space-y-5">
                        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Todos os campos são obrigatórios. O CNPJ é exigido apenas para empreendedores.</p>

                        {/* NOME */}
                        <div>

                            <label
                                htmlFor="nome"
                                className="font-black text-gray-800 dark:text-white"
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
                                className="w-full mt-2 border border-cyan-900/10 bg-slate-50/90 dark:bg-slate-800 rounded-2xl p-4 min-h-12 font-medium outline-none transition focus:border-cyan-600 focus:bg-white dark:border-cyan-300/10 dark:text-white"
                            />

                        </div>

                        {/* EMAIL */}
                        <div>

                            <label
                                htmlFor="email"
                                className="font-black text-gray-800 dark:text-white"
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
                                className="w-full mt-2 border border-cyan-900/10 bg-slate-50/90 dark:bg-slate-800 rounded-2xl p-4 min-h-12 font-medium outline-none transition focus:border-cyan-600 focus:bg-white dark:border-cyan-300/10 dark:text-white"
                            />

                        </div>

                        {/* TELEFONE */}
                        <div>

                            <label
                                htmlFor="telefone"
                                className="font-black text-gray-800 dark:text-white"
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
                                className="w-full mt-2 border border-cyan-900/10 bg-slate-50/90 dark:bg-slate-800 rounded-2xl p-4 min-h-12 font-medium outline-none transition focus:border-cyan-600 focus:bg-white dark:border-cyan-300/10 dark:text-white"
                            />

                        </div>

                        {/* TIPO */}
                        <div>

                            <label
                                htmlFor="tipo"
                                className="font-black text-gray-800 dark:text-white"
                            >
                                Tipo de conta
                            </label>

                            <select
                                id="tipo"
                                value={tipo}
                                onChange={(e) => alterarTipo(e.target.value)}
                                className="w-full mt-2 border border-cyan-900/10 bg-slate-50/90 dark:bg-slate-800 rounded-2xl p-4 min-h-12 font-medium outline-none transition focus:border-cyan-600 focus:bg-white dark:border-cyan-300/10 dark:text-white"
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
                                    className="font-black text-gray-800 dark:text-white"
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
                                    className="w-full mt-2 border border-cyan-900/10 bg-slate-50/90 dark:bg-slate-800 rounded-2xl p-4 min-h-12 font-medium outline-none transition focus:border-cyan-600 focus:bg-white dark:border-cyan-300/10 dark:text-white"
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
                                className="font-black text-gray-800 dark:text-white"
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
                                    className="w-full mt-2 border border-cyan-900/10 bg-slate-50/90 dark:bg-slate-800 rounded-2xl p-4 pr-24 min-h-12 font-medium outline-none transition focus:border-cyan-600 focus:bg-white dark:border-cyan-300/10 dark:text-white"
                                />

                                <button
                                    type="button"
                                    onClick={() => setVerSenha(!verSenha)}
                                    aria-label={verSenha ? "Ocultar senha" : "Mostrar senha"}
                                    aria-pressed={verSenha}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-orange-600 font-black"
                                >
                                    {verSenha ? "Ocultar" : "Ver"}
                                </button>

                            </div>
                            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Use pelo menos 8 caracteres.</p>

                        </div>

                        {/* CRIAR CONTA */}
                        <button
                            type="submit"
                            disabled={carregando}
                            className="press w-full rounded-2xl bg-orange-600 py-5 text-xl font-black text-white shadow-xl shadow-orange-600/20 transition hover:bg-orange-700 disabled:bg-gray-400"
                        >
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
                            className="text-orange-600 font-black ml-2"
                        >
                            Entrar
                        </Link>

                    </p>

                    {/* INÍCIO */}
                    <Link
                        href="/"
                        className="block text-center mt-6 text-gray-400 hover:text-orange-600 font-bold"
                    >
                        Voltar para início
                    </Link>

                </div>
            </div>
            </div>

            {/* MODAL ESCOLHA GOOGLE */}
            {mostrarEscolhaGoogle && (
                <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center px-4">

                    <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-[30px] shadow-2xl p-8">

                        <div className="text-center">

                            <div className="w-16 h-16 mx-auto rounded-2xl bg-orange-100 dark:bg-orange-950/40 flex items-center justify-center text-3xl">
                                👤
                            </div>

                            <h3 className="text-3xl font-black text-gray-900 dark:text-white mt-5">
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
                                className={`w-full text-left p-5 rounded-2xl border-2 transition ${
                                    tipoGoogle === "cliente"
                                        ? "border-orange-600 bg-orange-50 dark:bg-orange-950/30"
                                        : "border-gray-200 dark:border-slate-700 hover:border-orange-300"
                                }`}
                            >

                                <div className="flex items-center gap-4">

                                    <div className="text-3xl">
                                        👤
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
                                className={`w-full text-left p-5 rounded-2xl border-2 transition ${
                                    tipoGoogle === "empreendedor"
                                        ? "border-orange-600 bg-orange-50 dark:bg-orange-950/30"
                                        : "border-gray-200 dark:border-slate-700 hover:border-orange-300"
                                }`}
                            >

                                <div className="flex items-center gap-4">

                                    <div className="text-3xl">
                                        🏪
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
                            <div className="mt-6 p-4 rounded-2xl bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-900">

                                <p className="text-sm text-orange-800 dark:text-orange-200 font-bold">
                                    🔐 O cadastro de empreendedor pelo Google também exigirá um CNPJ.
                                </p>

                            </div>
                        )}

                        <div className="flex gap-3 mt-7">

                            <button
                                type="button"
                                onClick={() => setMostrarEscolhaGoogle(false)}
                                disabled={carregandoGoogle}
                                className="flex-1 border border-gray-300 dark:border-slate-700 text-gray-700 dark:text-gray-200 font-bold py-4 rounded-2xl hover:bg-gray-50 dark:hover:bg-slate-800 transition"
                            >
                                Cancelar
                            </button>

                            <button
                                type="button"
                                onClick={continuarComGoogle}
                                disabled={carregandoGoogle}
                                className="flex-1 bg-orange-600 hover:bg-orange-700 disabled:bg-gray-400 text-white font-black py-4 rounded-2xl transition"
                            >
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