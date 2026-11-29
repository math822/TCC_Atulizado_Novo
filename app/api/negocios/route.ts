import { NextResponse } from "next/server"
import prisma from "../../lib/prisma"
import { exigirEmpreendedor, sessaoObrigatoria } from "../../lib/auth"
import { categoriaPermiteAgendamento } from "../../lib/agendamento"
import { validarUrlImagem } from "../../lib/imagem"

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const busca = searchParams.get("busca") || ""
    const categoria = searchParams.get("categoria") || ""
    const cidade = searchParams.get("cidade") || ""
    const bairro = searchParams.get("bairro") || ""
    const ordenar = searchParams.get("ordenar") || "recentes"
    const destaques = searchParams.get("destaques") === "true"

    // Paginação só entra quando a tela pede; as telas que montam destaques
    // precisam da lista inteira para escolher um por categoria.
    const limite = Number(searchParams.get("limite")) || 0
    const pagina = Number(searchParams.get("pagina")) || 1

    const where: any = {
      OR: [
        { status: null },
        { status: { notIn: ["inativo", "pausado", "oculto"] } }
      ]
    }

    if (busca) {
      where.AND = {
        OR: [
          { nome: { contains: busca, mode: "insensitive" } },
          { descricao: { contains: busca, mode: "insensitive" } },
          { endereco: { bairro: { contains: busca, mode: "insensitive" } } },
          { endereco: { cidade: { contains: busca, mode: "insensitive" } } },
          { categoria: { nome: { contains: busca, mode: "insensitive" } } },
          {
            produtos: {
              some: {
                nome: { contains: busca, mode: "insensitive" },
                OR: [
                  { status: null },
                  { status: { notIn: ["indisponivel", "pausado", "inativo", "oculto"] } }
                ]
              }
            }
          }
        ]
      }
    }

    if (categoria) {
      where.categoria = { nome: categoria }
    }

    if (cidade) {
      where.endereco = {
        cidade: { contains: cidade, mode: "insensitive" }
      }
    }

    if (bairro) {
      where.endereco = {
        ...(where.endereco || {}),
        bairro: { contains: bairro, mode: "insensitive" }
      }
    }

    const negocios = await prisma.negocio.findMany({
      where,
      include: {
        usuario: {
          select: {
            id_usuario: true,
            nome: true,
            foto_perfil: true
          }
        },
        categoria: true,
        endereco: true,
        fotos: { orderBy: [{ capa: "desc" }, { ordem: "asc" }, { id_foto: "asc" }] }
      },
      orderBy:
        ordenar === "avaliacao"
          ? [{ media_avaliacao: "desc" }, { data_criacao: "desc" }]
          : { data_criacao: "desc" },
      ...(limite && !destaques
        ? { take: limite, skip: (pagina - 1) * limite }
        : {})
    })

    const negociosPublicos = negocios.map((negocio) => ({
      ...negocio,
      telefone: undefined,
      chave_pix: undefined,
    }))

    if (destaques) {
      const categoriasIncluidas = new Set<string>()
      const melhoresPorCategoria = negociosPublicos.filter((negocio) => {
        if (!negocio.id_categoria || categoriasIncluidas.has(negocio.id_categoria)) {
          return false
        }
        categoriasIncluidas.add(negocio.id_categoria)
        return true
      })

      return NextResponse.json(melhoresPorCategoria)
    }

    return NextResponse.json(negociosPublicos)
  } catch (error) {
    console.log("ERRO API NEGOCIOS:", error)

    return NextResponse.json(
      { error: "Erro ao buscar negócios" },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()

    // A identidade de quem cria o negócio vem do cookie de sessão, não do corpo.
    const sessao = await sessaoObrigatoria(body.id_usuario || body.usuarioId)

    if (sessao instanceof NextResponse) {
      return sessao
    }

    const id_usuario = sessao.id_usuario

    const bloqueado = await exigirEmpreendedor(id_usuario)

    if (bloqueado) {
      return bloqueado
    }

    const categoria = body.id_categoria
      ? await prisma.categoria.findUnique({
          where: { id_categoria: String(body.id_categoria) },
          select: { nome: true },
        })
      : null

    if (body.id_categoria && !categoria) {
      return NextResponse.json(
        { error: "Categoria não encontrada." },
        { status: 400 }
      )
    }

    if (body.agendamento_ativo && !categoriaPermiteAgendamento(categoria?.nome)) {
      return NextResponse.json(
        { error: "Agendamento disponível apenas para negócios de serviço ou atendimento personalizado." },
        { status: 400 }
      )
    }

    const latitude = body.latitude === undefined || body.latitude === "" ? null : Number(body.latitude)
    const longitude = body.longitude === undefined || body.longitude === "" ? null : Number(body.longitude)

    if ((latitude !== null && (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)) ||
        (longitude !== null && (!Number.isFinite(longitude) || longitude < -180 || longitude > 180))) {
      return NextResponse.json({ error: "Coordenadas inválidas." }, { status: 400 })
    }

    const imagensInformadas = Array.isArray(body.imagens)
      ? body.imagens
      : body.imagem ? [body.imagem] : []
    if (imagensInformadas.length > 10) {
      return NextResponse.json({ error: "Envie no máximo 10 imagens." }, { status: 400 })
    }
    const imagensValidas = imagensInformadas.map(validarUrlImagem)
    if (imagensValidas.some((imagem) => !imagem)) {
      return NextResponse.json({ error: "Envie as imagens pelo upload da plataforma." }, { status: 400 })
    }
    const imagens = imagensValidas.filter((imagem): imagem is string => Boolean(imagem))
    const chavePix = body.chave_pix ? String(body.chave_pix).trim().slice(0, 120) : null

    const negocio = await prisma.negocio.create({
      data: {
        nome: body.nome,
        descricao: body.descricao || null,
        telefone: body.telefone || null,
        chave_pix: chavePix,
        horario_funcionamento: body.horario_funcionamento || null,
        agendamento_ativo: Boolean(body.agendamento_ativo) && categoriaPermiteAgendamento(categoria?.nome),
        status: body.status || "ativo",
        id_usuario: id_usuario,
        id_categoria: body.id_categoria || null,
        endereco: {
          create: {
            cep: body.cep || null,
            rua: body.rua || null,
            numero: body.numero || null,
            bairro: body.bairro || null,
            cidade: body.cidade || null,
            estado: body.estado || null,
            latitude,
            longitude
          }
        },
        ...(imagens.length
          ? { fotos: { create: imagens.map((url: string, ordem: number) => ({ url, capa: ordem === 0, ordem })) } }
          : {})
      },
      include: {
        usuario: {
          select: {
            id_usuario: true,
            nome: true,
            foto_perfil: true
          }
        },
        categoria: true,
        endereco: true,
        fotos: { orderBy: [{ capa: "desc" }, { ordem: "asc" }, { id_foto: "asc" }] }
      }
    })

    return NextResponse.json(
      {
        message: "Negócio cadastrado",
        negocio
      },
      { status: 201 }
    )
  } catch (error) {
    console.log("ERRO CADASTRAR NEGOCIO:", error)

    return NextResponse.json(
      { error: "Erro ao cadastrar negócio" },
      { status: 500 }
    )
  }
}