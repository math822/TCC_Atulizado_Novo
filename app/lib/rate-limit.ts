import { NextResponse } from "next/server"

type Bucket = { quantidade: number; expiraEm: number }

const estadoGlobal = globalThis as unknown as {
  rateLimitLadavendinha?: Map<string, Bucket>
}

const buckets = estadoGlobal.rateLimitLadavendinha || new Map<string, Bucket>()
estadoGlobal.rateLimitLadavendinha = buckets

export function limitarRequisicao(
  req: Request,
  chave: string,
  limite: number,
  janelaMs: number
): NextResponse | null {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || req.headers.get("x-real-ip")
    || "local"
  const identificador = `${chave}:${ip}`
  const agora = Date.now()

  if (buckets.size > 5000) {
    for (const [id, bucket] of buckets) {
      if (bucket.expiraEm <= agora) buckets.delete(id)
    }
  }

  const bucket = buckets.get(identificador)

  if (!bucket || bucket.expiraEm <= agora) {
    buckets.set(identificador, { quantidade: 1, expiraEm: agora + janelaMs })
    return null
  }

  bucket.quantidade += 1

  if (bucket.quantidade > limite) {
    const segundos = Math.max(1, Math.ceil((bucket.expiraEm - agora) / 1000))
    return NextResponse.json(
      { error: "Muitas tentativas. Aguarde um pouco antes de tentar novamente." },
      { status: 429, headers: { "Retry-After": String(segundos) } }
    )
  }

  return null
}
