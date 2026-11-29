const encoder = new TextEncoder()
const duracaoSessaoMs = 60 * 60 * 24 * 7 * 1000

function segredo(): string {
  const valor = process.env.AUTH_SECRET
  if (!valor || valor.length < 32 || valor === "defina-uma-chave-aleatoria-forte-aqui") {
    throw new Error("AUTH_SECRET deve ter pelo menos 32 caracteres e não pode usar o valor de exemplo")
  }
  return valor
}

function base64Url(valor: ArrayBuffer | Uint8Array | string): string {
  const bytes = typeof valor === "string" ? encoder.encode(valor) : new Uint8Array(valor)
  let binario = ""
  for (const byte of bytes) binario += String.fromCharCode(byte)
  return btoa(binario).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "")
}

function textoBase64Url(valor: string): string {
  const bytes = Uint8Array.from(atob(valor.replace(/-/g, "+").replace(/_/g, "/")), (char) => char.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

async function chaveHmac() {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(segredo()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  )
}

export async function criarCookieSessao(dados: Record<string, unknown>): Promise<string> {
  const payload = base64Url(JSON.stringify({ ...dados, expira_em: Date.now() + duracaoSessaoMs }))
  const chave = await chaveHmac()
  const assinatura = await crypto.subtle.sign("HMAC", chave, encoder.encode(payload))
  return `${payload}.${base64Url(assinatura)}`
}

export async function lerCookieSessao(raw?: string): Promise<Record<string, unknown> | null> {
  if (!raw) return null

  const [payload, assinatura, extra] = raw.split(".")
  if (!payload || !assinatura || extra) return null

  try {
    const chave = await chaveHmac()
    const valido = await crypto.subtle.verify(
      "HMAC",
      chave,
      Uint8Array.from(atob(assinatura.replace(/-/g, "+").replace(/_/g, "/")), (char) => char.charCodeAt(0)),
      encoder.encode(payload)
    )
    if (!valido) return null

    const dados = JSON.parse(textoBase64Url(payload))
    if (!dados?.id_usuario || !dados?.expira_em || dados.expira_em < Date.now()) return null
    return dados as Record<string, unknown>
  } catch {
    return null
  }
}
