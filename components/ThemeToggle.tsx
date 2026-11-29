"use client"

import { Moon, Sun } from "lucide-react"
import { useEffect, useState } from "react"
import { useTheme } from "next-themes"

export default function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <div className="ui-skeleton h-11 w-32 rounded-2xl" />
  }

  const isDark = (theme === "system" ? resolvedTheme : theme) === "dark"

  const alternarTema = () => {
    setTheme(isDark ? "light" : "dark")
  }

  return (
    <button
      type="button"
      onClick={alternarTema}
      className="ui-segment relative h-11 w-32 p-1"
      aria-label="Alternar tema"
      aria-pressed={isDark}
    >
      <span
        className={`absolute bottom-1 left-1 top-1 w-[58px] rounded-xl bg-slate-900 shadow-lg transition-transform duration-300 ease-in-out dark:bg-orange-700 ${
          isDark ? "translate-x-[60px]" : "translate-x-0"
        }`}
        aria-hidden="true"
      />
      <span className={`relative z-10 flex flex-1 items-center justify-center gap-1 text-[10px] font-black transition-colors ${!isDark ? "text-white" : "text-slate-500 dark:text-slate-400"}`}>
        <Sun size={13} aria-hidden="true" /> Claro
      </span>
      <span className={`relative z-10 flex flex-1 items-center justify-center gap-1 text-[10px] font-black transition-colors ${isDark ? "text-white" : "text-slate-500 dark:text-slate-400"}`}>
        <Moon size={13} aria-hidden="true" /> Escuro
      </span>
    </button>
  )
}