export function destinoInternoSeguro(valor: string | null): string | null {
  if (!valor || !valor.startsWith("/") || valor.startsWith("//")) return null

  try {
    const base = "http://ladavendinha.local"
    const destino = new URL(valor, base)
    if (destino.origin !== base) return null
    return `${destino.pathname}${destino.search}${destino.hash}`
  } catch {
    return null
  }
}
