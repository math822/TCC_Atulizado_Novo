type Props = {
  latitude?: number | null
  longitude?: number | null
  nome: string
  endereco?: string | null
}

export default function MapaNegocio({ latitude, longitude, nome, endereco }: Props) {
  if (!latitude || !longitude) {
    return (
      <div className="flex min-h-56 items-center justify-center rounded-3xl bg-slate-100 p-6 text-center font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
        {endereco ? "Mapa ainda não localizado para este endereço." : "Endereço no mapa não informado."}
      </div>
    )
  }

  const delta = 0.008
  const bbox = [longitude - delta, latitude - delta, longitude + delta, latitude + delta].join(",")
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${latitude},${longitude}`

  return (
    <div className="overflow-hidden rounded-3xl border border-cyan-900/10 dark:border-cyan-300/10">
      <iframe
        title={`Mapa de ${nome}`}
        src={src}
        loading="lazy"
        className="h-80 w-full border-0"
        referrerPolicy="no-referrer-when-downgrade"
      />
      <a
        href={`https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=17/${latitude}/${longitude}`}
        target="_blank"
        rel="noreferrer"
        className="press flex min-h-12 items-center justify-center bg-cyan-700 px-5 font-black text-white transition hover:bg-cyan-800"
      >
        Abrir mapa ampliado
      </a>
    </div>
  )
}
