import type { Metadata } from "next"
import prisma from "../lib/prisma"
import NegociosConteudo from "./NegociosConteudo"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Negócios locais",
  description: "Conheça lojas, profissionais e serviços cadastrados na Lá da Vendinha.",
  alternates: { canonical: "/negocio" },
}

export default async function NegociosPage() {
  const negocios = await prisma.negocio.findMany({
    where: {
      OR: [
        { status: null },
        { status: { notIn: ["inativo", "pausado", "oculto"] } },
      ],
    },
    include: {
      categoria: true,
      endereco: true,
      fotos: { orderBy: [{ capa: "desc" }, { ordem: "asc" }, { id_foto: "asc" }] },
    },
    orderBy: { data_criacao: "desc" },
    take: 9,
  }).catch(() => [])

  const negociosPublicos = negocios.map((negocio) => ({
    id_negocio: negocio.id_negocio,
    nome: negocio.nome,
    descricao: negocio.descricao,
    media_avaliacao: Number(negocio.media_avaliacao),
    status: negocio.status,
    categoria: negocio.categoria,
    endereco: negocio.endereco,
    fotos: negocio.fotos,
  }))

  return <NegociosConteudo initialNegocios={negociosPublicos} initialTemMais={negociosPublicos.length === 9} />
}
