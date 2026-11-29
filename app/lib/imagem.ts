const TAMANHO_MAX_IMAGEM_URL = 2048

export function validarUrlImagem(valor: unknown): string | null {
  if (typeof valor !== "string") return null

  const url = valor.trim()
  if (!url || url.length > TAMANHO_MAX_IMAGEM_URL) return null

  if (url.startsWith("/")) {
    if (url.startsWith("//") || url.includes("\\") || /[\u0000-\u001F\u007F]/.test(url)) return null
    return url
  }

  try {
    const parsed = new URL(url)
    const base = process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL).hostname : ""
    return ["http:", "https:"].includes(parsed.protocol) && base && parsed.hostname === base
      ? url
      : null
  } catch {
    return null
  }
}
