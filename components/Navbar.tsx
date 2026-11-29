"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { useTheme } from "next-themes"
import {
  Bell,
  CalendarDays,
  Heart,
  Home,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  Package,
  Sun,
  UserPlus,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react"
import SearchBar from "./SearchBar"

interface NavbarProps {
    busca?: string
    setBusca?: (valor: string) => void
}

type NotificacaoConta = {
    id_notificacao: string
    titulo: string
    mensagem: string
    link: string | null
    lida: boolean
}

export default function Navbar({
    busca = "",
    setBusca
}: NavbarProps) {

    const [usuario, setUsuario] = useState<any>(null)
    const [naoLidas, setNaoLidas] = useState(0)
    const [notificacoesConta, setNotificacoesConta] = useState<NotificacaoConta[]>([])
    const [notifAberto, setNotifAberto] = useState(false)
    const notifRef = useRef<HTMLDivElement>(null)
    const notifBotaoRef = useRef<HTMLButtonElement>(null)

    const [menuAberto, setMenuAberto] = useState(false)
    const menuRef = useRef<HTMLDivElement>(null)
    const menuBotaoRef = useRef<HTMLButtonElement>(null)
    const pathname = usePathname()

    const { resolvedTheme, setTheme } = useTheme()
    const [montado, setMontado] = useState(false)

    const temaEscuro = resolvedTheme === "dark"

    // Carrega usuário ao iniciar
    useEffect(() => {
        setMontado(true)

        const salvo = localStorage.getItem("usuario")

        if (salvo) {
            try {
                setUsuario(JSON.parse(salvo))
            } catch (e) {
                console.error("Erro ao ler usuário", e)
                localStorage.removeItem("usuario")
            }
        }
    }, [])

    // Busca contador de mensagens não lidas quando há usuário logado
    useEffect(() => {
        if (!usuario?.id_usuario) {
            setNaoLidas(0)
            setNotificacoesConta([])
            return
        }

        async function carregarNovidades() {
            await Promise.all([
                fetch(`/api/chat/conversas?id_usuario=${usuario.id_usuario}`)
                    .then((r) => (r.ok ? r.json() : []))
                    .then((dados) => {
                        if (Array.isArray(dados)) {
                            setNaoLidas(dados.reduce((s: number, c: any) => s + (c.nao_lidas || 0), 0))
                        }
                    })
                    .catch(() => {}),
                fetch("/api/notificacoes")
                    .then((r) => (r.ok ? r.json() : {}))
                    .then((dados: { notificacoes?: NotificacaoConta[] }) => setNotificacoesConta(dados.notificacoes || []))
                    .catch(() => {})
            ])
        }

        carregarNovidades()
        const intervalo = window.setInterval(carregarNovidades, 60000)
        return () => window.clearInterval(intervalo)
    }, [usuario])

    // Fecha os painéis abertos ao clicar fora deles
    useEffect(() => {
        function aoClicarFora(e: MouseEvent) {
            if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
                setNotifAberto(false)
            }
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setMenuAberto(false)
            }
        }
        document.addEventListener("mousedown", aoClicarFora)
        return () => document.removeEventListener("mousedown", aoClicarFora)
    }, [])

    useEffect(() => {
        setNotifAberto(false)
        setMenuAberto(false)
    }, [pathname])

    useEffect(() => {
        if (!notifAberto && !menuAberto) return

        const container = notifAberto ? notifRef.current : menuRef.current
        const gatilho = notifAberto ? notifBotaoRef.current : menuBotaoRef.current
        const painel = container?.querySelector<HTMLElement>(".ui-dropdown")
        const focaveis = Array.from(painel?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') || [])
        ;(focaveis[0] || painel)?.focus()

        function aoTeclar(e: KeyboardEvent) {
            if (e.key === "Escape") {
                setNotifAberto(false)
                setMenuAberto(false)
                gatilho?.focus()
                return
            }

            if (e.key !== "Tab" || !focaveis.length) return

            const primeiro = focaveis[0]
            const ultimo = focaveis[focaveis.length - 1]

            if (e.shiftKey && document.activeElement === primeiro) {
                e.preventDefault()
                ultimo.focus()
            } else if (!e.shiftKey && document.activeElement === ultimo) {
                e.preventDefault()
                primeiro.focus()
            }
        }

        document.addEventListener("keydown", aoTeclar)
        return () => document.removeEventListener("keydown", aoTeclar)
    }, [notifAberto, menuAberto])

    // Monta a lista de notificações ativas (mensagens + notificações da conta)
    const notificacoes: { id?: string; icone: LucideIcon; texto: string; href: string }[] = []
    if (usuario) {
        if (naoLidas > 0) {
            notificacoes.push({
                icone: MessageCircle,
                texto: `Você tem ${naoLidas} mensagem${naoLidas > 1 ? "ns" : ""} não lida${naoLidas > 1 ? "s" : ""}`,
                href: "/mensagens"
            })
        }
        for (const item of notificacoesConta.filter((item) => !item.lida)) {
            notificacoes.push({
                id: item.id_notificacao,
                icone: CalendarDays,
                texto: `${item.titulo}: ${item.mensagem}`,
                href: item.link || "/perfil"
            })
        }
    }
    const temNotificacao = notificacoes.length > 0

    // Itens do menu que aparece no celular.
    const menu: { icone: LucideIcon; texto: string; href: string }[] = usuario
        ? [
            { icone: Home, texto: "Início", href: "/" },
            { icone: UserRound, texto: "Meu perfil", href: "/perfil" },
            { icone: CalendarDays, texto: "Meus agendamentos", href: "/meus-agendamentos" },
            ...(usuario.tipo === "empreendedor"
                ? [{ icone: LayoutDashboard, texto: "Painel", href: "/dashboard" }, { icone: Package, texto: "Meus produtos", href: "/produtos" }]
                : []),
        ]
        : [
            { icone: Home, texto: "Início", href: "/" },
            { icone: KeyRound, texto: "Entrar", href: "/login" },
            { icone: UserPlus, texto: "Criar conta", href: "/cadastro" },
        ]

    async function marcarNotificacao(id?: string) {
        if (!id) return
        await fetch("/api/notificacoes", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id_notificacao: id })
        })
        setNotificacoesConta((atuais) => atuais.map((item) => item.id_notificacao === id ? { ...item, lida: true } : item))
    }

    // Alterna o tema usando o next-themes
    function alternarTema() {
        setTheme(temaEscuro ? "light" : "dark")
    }

    // Sair da conta
    async function sair() {
        await fetch("/api/auth/logout", { method: "POST" })
        localStorage.removeItem("usuario")
        setUsuario(null)
        window.location.href = "/"
    }

    return (
        <header className="sticky top-0 z-50 border-b border-cyan-900/10 bg-white/80 shadow-[0_12px_45px_-30px_rgba(8,145,178,0.9)] backdrop-blur-2xl transition-colors dark:border-cyan-300/10 dark:bg-slate-950/80">

            <div className="mx-auto flex min-h-20 max-w-7xl flex-wrap items-center justify-between gap-x-3 px-4 py-3 sm:flex-nowrap sm:px-6 lg:px-8">

                {/* LOGO */}
                <Link
                    href="/"
                    aria-label="Lá da Vendinha — página inicial"
                    className="group flex flex-shrink-0 items-center gap-3 rounded-2xl"
                >
                    <img
                        src="/marca.png"
                        alt=""
                        width={44}
                        height={44}
                        className="h-11 w-11 rounded-2xl object-cover shadow-lg shadow-orange-600/20 transition-transform group-hover:scale-105"
                    />

                    <span className="hidden text-xl font-black tracking-tight text-slate-950 dark:text-white sm:inline-block">
                        Lá da <span className="text-orange-600">Vendinha</span>
                    </span>
                </Link>

                {/* BUSCA */}
                {pathname !== "/" && (
                  <SearchBar
                    busca={setBusca ? busca : undefined}
                    setBusca={setBusca}
                    className="order-3 mt-3 basis-full sm:order-none sm:mx-2 sm:mt-0 sm:max-w-md sm:basis-auto flex-1"
                    inputClassName="ui-input min-h-12 w-full rounded-2xl py-3 pl-12 pr-4 text-base font-semibold"
                  />
                )}

                {/* ÍCONES */}
                <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">

                    {usuario && (
                    <>
                    {/* MENSAGENS */}
                    <Link
                        href="/mensagens"
                        title="Mensagens"
                        aria-label={naoLidas > 0 ? `Abrir mensagens, ${naoLidas} não lidas` : "Abrir mensagens"}
                        className="ui-icon-button relative"
                    >
                        <MessageCircle size={22} aria-hidden="true" />
                        {naoLidas > 0 && (
                            <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-700 px-1 text-[11px] font-black text-white ring-2 ring-white dark:ring-slate-950">
                                {naoLidas > 9 ? "9+" : naoLidas}
                            </span>
                        )}
                    </Link>

                    {/* FAVORITOS */}
                    <Link
                        href="/perfil#favoritos"
                        title="Meus Favoritos"
                        aria-label="Abrir meus favoritos"
                        className="ui-icon-button"
                    >
                        <Heart size={22} aria-hidden="true" />
                    </Link>

                    {/* NOTIFICAÇÕES */}
                    <div ref={notifRef} className="relative">
                        <button
                            ref={notifBotaoRef}
                            type="button"
                            title="Notificações"
                            aria-label={temNotificacao ? "Abrir notificações, há novidades" : "Abrir notificações"}
                            aria-expanded={notifAberto}
                            aria-controls="menu-notificacoes"
                            onClick={() => { setNotifAberto((v) => !v); setMenuAberto(false) }}
                            className="ui-icon-button relative"
                        >
                            <Bell size={22} aria-hidden="true" />

                            {temNotificacao && (
                                <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-orange-600 rounded-full ring-2 ring-white dark:ring-slate-900 animate-pulse" />
                            )}
                        </button>

                        {notifAberto && (
                            <div id="menu-notificacoes" tabIndex={-1} className="ui-dropdown absolute right-0 top-full z-50 mt-3 w-80 overflow-hidden text-slate-900 outline-none dark:text-white">
                                <p className="border-b border-cyan-900/10 px-4 py-2.5 text-sm font-black dark:border-cyan-300/10">
                                    Notificações
                                </p>
                                {notificacoes.length === 0 ? (
                                    <p className="px-4 py-4 text-sm text-slate-500 dark:text-slate-400">
                                        Nenhuma notificação nova.
                                    </p>
                                ) : (
                                    <ul className="py-1">
                                        {notificacoes.map((n, i) => {
                                            const Icone = n.icone
                                            return (
                                            <li key={n.id || i}>
                                                <Link
                                                    href={n.href}
                                                    onClick={() => { setNotifAberto(false); marcarNotificacao(n.id) }}
                                                    className="ui-suggestion flex items-start gap-3 px-4 py-3 text-sm font-semibold transition hover:bg-orange-50/70 dark:hover:bg-slate-800/70"
                                                >
                                                    <span className="mt-0.5 flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300">
                                                        <Icone size={17} aria-hidden="true" />
                                                    </span>
                                                    <span className="min-w-0 flex-1 leading-snug">{n.texto}</span>
                                                </Link>
                                            </li>
                                            )
                                        })}
                                    </ul>
                                )}
                            </div>
                        )}
                    </div>

                    </>
                    )}

                    {/* TEMA */}
                    <button
                        type="button"
                        onClick={alternarTema}
                        title={
                            !montado
                                ? "Alternar tema"
                                : temaEscuro
                                ? "Mudar para Modo Claro"
                                : "Mudar para Modo Escuro"
                        }
                        aria-label={
                            !montado
                                ? "Alternar entre tema claro e escuro"
                                : temaEscuro
                                ? "Mudar para modo claro"
                                : "Mudar para modo escuro"
                        }
                        className="ui-icon-button"
                    >
                        {montado ? (temaEscuro ? <Sun size={22} aria-hidden="true" /> : <Moon size={22} aria-hidden="true" />) : <span className="h-[22px] w-[22px]" />}
                    </button>

                    {/* DIVISÓRIA */}
                    <div className="h-6 w-[1px] bg-gray-200 dark:bg-slate-700 hidden sm:block" />

                    {/* USUÁRIO LOGADO */}
                    {usuario ? (

                        <div className="flex items-center gap-2">

                            {/* PAINEL DO EMPREENDEDOR */}
                            {usuario.tipo === "empreendedor" && (
                                <Link
                                    href="/dashboard"
                                    title="Painel do empreendedor"
                                    className="ui-button ui-button-accent ui-button-sm hidden rounded-full sm:inline-flex"
                                >
                                    <LayoutDashboard size={16} aria-hidden="true" />
                                    Painel
                                </Link>
                            )}

                            {/* PERFIL */}
                            <Link
                                href="/perfil"
                                title="Meu perfil"
                                className="ui-button ui-button-secondary min-h-11 gap-2 rounded-full p-1.5 pl-3"
                            >

                                <span className="text-xs font-bold text-gray-800 dark:text-gray-200 max-w-[100px] truncate hidden md:inline-block">
                                    {usuario.nome || "Minha Conta"}
                                </span>

                                {/* FOTO DO PERFIL / GOOGLE */}
                                <div className="w-8 h-8 rounded-full overflow-hidden bg-orange-700 text-white font-black text-sm flex items-center justify-center">

                                    {usuario.foto_perfil ? (

                                        <img
                                            src={usuario.foto_perfil}
                                            alt={`Foto de ${usuario.nome || "usuário"}`}
                                            className="w-full h-full object-cover"
                                        />

                                    ) : (

                                        usuario.nome
                                            ? usuario.nome[0].toUpperCase()
                                            : <UserRound size={18} aria-hidden="true" />

                                    )}

                                </div>

                            </Link>

                            {/* SAIR */}
                            <button
                                type="button"
                                onClick={sair}
                                title="Sair da conta"
                                className="ui-button ui-button-ghost ui-button-sm hidden border border-red-200/70 text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-900/50 dark:hover:bg-red-950/30 dark:hover:text-red-300 sm:inline-flex"
                            >
                                <LogOut size={16} aria-hidden="true" />
                                Sair
                            </button>

                        </div>

                    ) : (

                        /* USUÁRIO NÃO LOGADO */
                        <div className="flex items-center gap-2">

                            {/* CRIAR CONTA */}
                            <Link
                                href="/cadastro"
                                className="ui-button ui-button-secondary hidden min-h-11 sm:inline-flex"
                            >
                                Criar conta
                            </Link>

                            {/* ENTRAR */}
                            <Link
                                href="/login"
                                className="ui-button ui-button-primary min-h-11"
                            >
                                Entrar
                            </Link>

                        </div>
                    )}

                    {/* MENU MOBILE: no celular os botões acima ficam ocultos,
                        então tudo que sumiu (Painel, Sair, Criar conta) vive aqui. */}
                    <div ref={menuRef} className="relative sm:hidden">
                        <button
                            ref={menuBotaoRef}
                            type="button"
                            onClick={() => { setMenuAberto((v) => !v); setNotifAberto(false) }}
                            aria-label={menuAberto ? "Fechar menu de navegação" : "Abrir menu de navegação"}
                            aria-expanded={menuAberto}
                            aria-controls="menu-navegacao"
                            className="ui-icon-button"
                        >
                            {menuAberto ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
                        </button>

                        {menuAberto && (
                            <nav id="menu-navegacao" tabIndex={-1} className="ui-dropdown absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden p-2 text-slate-900 outline-none dark:text-white">
                                {menu.map((item) => {
                                    const Icone = item.icone
                                    return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        aria-current={pathname === item.href ? "page" : undefined}
                                        onClick={() => setMenuAberto(false)}
                                        className="ui-suggestion flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition hover:bg-orange-50/70 dark:hover:bg-slate-800/70"
                                    >
                                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300">
                                            <Icone size={17} aria-hidden="true" />
                                        </span>
                                        {item.texto}
                                    </Link>
                                    )
                                })}

                                {usuario && (
                                    <button
                                        type="button"
                                        onClick={() => { setMenuAberto(false); sair() }}
                                        className="ui-suggestion mt-1 flex w-full items-center gap-3 rounded-xl border-t border-cyan-900/10 px-3 py-3 text-left text-sm font-bold text-red-700 transition hover:bg-red-50 dark:border-cyan-300/10 dark:hover:bg-red-950/30 dark:text-red-300"
                                    >
                                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-300">
                                            <LogOut size={17} aria-hidden="true" />
                                        </span>
                                        Sair da conta
                                    </button>
                                )}
                            </nav>
                        )}
                    </div>

                </div>
            </div>
        </header>
    )
}