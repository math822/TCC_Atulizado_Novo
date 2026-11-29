import { ExternalLink } from "lucide-react"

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
      <div className="ui-card flex min-h-56 items-center justify-center p-6 text-center font-bold text-slate-600 dark:text-slate-300">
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
    <div className="ui-card overflow-hidden">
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
        className="ui-button ui-button-accent ui-button-block"
      >
        <ExternalLink size={18} aria-hidden="true" />
        Abrir no Google Maps
      </a>
    </div>
  )
}
