type Props = {
  latitude?: number | null
  longitude?: number | null
  nome: string
  endereco?: string | null
}

export default function MapaNegocio({ latitude, longitude, nome, endereco }: Props) {
  const temCoordenadas =
    typeof latitude === "number" && Number.isFinite(latitude) &&
    typeof longitude === "number" && Number.isFinite(longitude)
  const consulta = temCoordenadas
    ? `${latitude},${longitude}`
    : endereco?.trim() || ""

  if (!consulta) {
    return (
      <div className="flex min-h-56 items-center justify-center rounded-3xl bg-slate-100 p-6 text-center font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
        Endereço no mapa não informado.
      </div>
    )
  }

  const chave = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim()
  const parametros = chave
    ? new URLSearchParams({ key: chave, q: consulta, zoom: "16" })
    : new URLSearchParams({ q: consulta, z: "16", output: "embed" })
  const origem = chave
    ? "https://www.google.com/maps/embed/v1/place"
    : "https://www.google.com/maps"
  const link = temCoordenadas
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(consulta)}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(consulta)}`

  return (
    <div className="overflow-hidden rounded-3xl border border-cyan-900/10 dark:border-cyan-300/10">
      <iframe
        title={`Mapa de ${nome}`}
        src={`${origem}?${parametros.toString()}`}
        loading="lazy"
        allowFullScreen
        className="h-80 w-full border-0"
        referrerPolicy="no-referrer-when-downgrade"
      />
      <a
        href={link}
        target="_blank"
        rel="noreferrer"
        className="press flex min-h-12 items-center justify-center bg-cyan-700 px-5 font-black text-white transition hover:bg-cyan-800"
      >
        Abrir no Google Maps
      </a>
    </div>
  )
}
