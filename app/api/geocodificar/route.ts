import { NextResponse } from "next/server"
import { exigirEmpreendedor } from "../../lib/auth"

export async function POST(req: Request) {
  try {
    const bloqueado = await exigirEmpreendedor()
    if (bloqueado) return bloqueado

    const body = await req.json()
    const partes = [body.rua, body.numero, body.bairro, body.cidade, body.estado, body.cep]
      .filter(Boolean)
      .map(String)
      .join(", ")

    if (partes.length < 8) {
      return NextResponse.json({ error: "Informe o endereço completo." }, { status: 400 })
    }

    const chaveGoogle = process.env.GOOGLE_MAPS_API_KEY?.trim()
    if (chaveGoogle) {
      try {
        const consultaGoogle = new URL("https://maps.googleapis.com/maps/api/geocode/json")
        consultaGoogle.searchParams.set("address", partes)
        consultaGoogle.searchParams.set("key", chaveGoogle)
        consultaGoogle.searchParams.set("region", "br")

        const respostaGoogle = await fetch(consultaGoogle, { cache: "no-store" })
        if (respostaGoogle.ok) {
          const dadosGoogle = await respostaGoogle.json()
          const localGoogle = dadosGoogle.status === "OK" ? dadosGoogle.results?.[0] : null
          const latitudeGoogle = Number(localGoogle?.geometry?.location?.lat)
          const longitudeGoogle = Number(localGoogle?.geometry?.location?.lng)

          if (Number.isFinite(latitudeGoogle) && Number.isFinite(longitudeGoogle)) {
            return NextResponse.json({
              latitude: latitudeGoogle,
              longitude: longitudeGoogle,
              endereco_encontrado: localGoogle.formatted_address,
            })
          }
        }
      } catch (error) {
        console.error("ERRO NA GEOCODIFICAÇÃO GOOGLE:", error)
      }
    }

    const consulta = new URL("https://nominatim.openstreetmap.org/search")
    consulta.searchParams.set("format", "jsonv2")
    consulta.searchParams.set("limit", "1")
    consulta.searchParams.set("countrycodes", "br")
    consulta.searchParams.set("q", partes)

    const resposta = await fetch(consulta, {
      headers: { "User-Agent": "Ladavendinha/1.0" },
      cache: "no-store"
    })
    if (!resposta.ok) throw new Error("Falha no geocodificador")

    const dados = await resposta.json()
    const local = Array.isArray(dados) ? dados[0] : null

    if (!local) {
      return NextResponse.json({ error: "Endereço não localizado no mapa." }, { status: 404 })
    }

    return NextResponse.json({
      latitude: Number(local.lat),
      longitude: Number(local.lon),
      endereco_encontrado: local.display_name
    })
  } catch (error) {
    console.error("ERRO AO GEOCODIFICAR:", error)
    return NextResponse.json({ error: "Não foi possível localizar o endereço." }, { status: 502 })
  }
}
