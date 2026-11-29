import prisma from "./lib/prisma"
import HomeConteudo from "./HomeConteudo"

export const dynamic = "force-dynamic"

export default async function HomePage() {
  const [negocios, categorias] = await Promise.all([
    prisma.negocio.findMany({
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
      orderBy: [{ media_avaliacao: "desc" }, { data_criacao: "desc" }],
    }).then((lista) => {
      const categoriasIncluidas = new Set<string>()
      return lista.filter((negocio) => {
        if (!negocio.id_categoria || categoriasIncluidas.has(negocio.id_categoria)) return false
        categoriasIncluidas.add(negocio.id_categoria)
        return true
      }).map((negocio) => ({
        id_negocio: negocio.id_negocio,
        nome: negocio.nome,
        descricao: negocio.descricao,
        media_avaliacao: Number(negocio.media_avaliacao),
        id_categoria: negocio.id_categoria,
        categoria: negocio.categoria,
        endereco: negocio.endereco,
        fotos: negocio.fotos,
      }))
    }).catch(() => []),
    prisma.categoria.findMany({ orderBy: { nome: "asc" } }).catch(() => []),
  ])

  return <HomeConteudo initialNegocios={negocios} initialCategorias={categorias} />
}
