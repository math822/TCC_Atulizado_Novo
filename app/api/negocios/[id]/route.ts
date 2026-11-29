import { NextResponse } from "next/server"

import prisma from "../../../lib/prisma"
import { exigirDonoNegocio, lerSessao } from "../../../lib/auth"
import { categoriaPermiteAgendamento } from "../../../lib/agendamento"
import { validarUrlImagem } from "../../../lib/imagem"

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const negocio = await prisma.negocio.findUnique({
      where: {
        id_negocio: id,
      },
      include: {
        endereco: true,
        fotos: { orderBy: [{ capa: "desc" }, { ordem: "asc" }, { id_foto: "asc" }] },
        produtos: {
          where: {
            OR: [
              { status: null },
              { status: { notIn: ["indisponivel", "pausado", "inativo", "oculto"] } }
            ]
          }
        },
        avaliacoes: {
          orderBy: { data: "desc" },
          // Só nome e foto: a conta inteira (inclusive o hash de senha) não vai para o cliente.
          include: { usuario: { select: { nome: true, foto_perfil: true } } },
        },
        usuario: {
          select: {
            id_usuario: true,
            nome: true,
            foto_perfil: true
          }
        },
        categoria: true,
        disponibilidades: { orderBy: [{ dia_semana: "asc" }, { hora_inicio: "asc" }] },
      },
    })

    if (!negocio) {
      return NextResponse.json(
        { error: "Negócio não encontrado" },
        { status: 404 }
      )
    }

    const sessao = await lerSessao()
    const negocioOculto = ["inativo", "pausado", "oculto"].includes(negocio.status || "")
    if (negocioOculto && sessao?.id_usuario !== negocio.id_usuario) {
      return NextResponse.json(
        { error: "Negócio não encontrado" },
        { status: 404 }
      )
    }

    const podeVerTelefone = sessao?.id_usuario === negocio.id_usuario
    return NextResponse.json(podeVerTelefone ? negocio : { ...negocio, telefone: undefined })
  } catch (error) {
    return NextResponse.json(
      { error: "Erro ao buscar negócio" },
      { status: 500 }
    )
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await req.json()

    const bloqueado = await exigirDonoNegocio(id)

    if (bloqueado) {
      return bloqueado
    }

    if (!String(body.nome || "").trim()) {
      return NextResponse.json(
        { error: "O nome do negócio é obrigatório" },
        { status: 400 }
      )
    }

    const negocioAtual = await prisma.negocio.findUnique({
      where: { id_negocio: id },
      select: { id_categoria: true, agendamento_ativo: true },
    })

    if (!negocioAtual) {
      return NextResponse.json(
        { error: "Negócio não encontrado" },
        { status: 404 }
      )
    }

    const idCategoria = body.id_categoria === undefined
      ? negocioAtual.id_categoria
      : body.id_categoria || null

    const categoria = idCategoria
      ? await prisma.categoria.findUnique({
          where: { id_categoria: String(idCategoria) },
          select: { nome: true },
        })
      : null

    if (idCategoria && !categoria) {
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

    const enderecoDados = {
      cep: body.cep || null,
      rua: body.rua || null,
      numero: body.numero || null,
      bairro: body.bairro || null,
      cidade: body.cidade || null,
      estado: body.estado || null,
      latitude,
      longitude,
    }

    // A tela de edição tem um único campo de foto, que é a capa usada em todos os cards.
    const imagem = typeof body.imagem === "string" && body.imagem.length > 0
      ? validarUrlImagem(body.imagem)
      : null
    if (typeof body.imagem === "string" && body.imagem.length > 0 && !imagem) {
      return NextResponse.json({ error: "Envie a imagem pelo upload da plataforma." }, { status: 400 })
    }

    const negocio = await prisma.negocio.update({
      where: {
        id_negocio: id,
      },
      data: {
        nome: String(body.nome).trim(),
        descricao: body.descricao || null,
        telefone: body.telefone || null,
        chave_pix: body.chave_pix === undefined ? undefined : String(body.chave_pix || "").trim().slice(0, 120) || null,
        horario_funcionamento: body.horario_funcionamento || null,
        id_categoria: idCategoria,
        agendamento_ativo: body.agendamento_ativo === undefined
          ? negocioAtual.agendamento_ativo && categoriaPermiteAgendamento(categoria?.nome)
          : Boolean(body.agendamento_ativo) && categoriaPermiteAgendamento(categoria?.nome),
        endereco: {
          upsert: {
            create: enderecoDados,
            update: enderecoDados,
          },
        },
        ...(imagem
          ? { fotos: { create: { url: imagem, capa: true, ordem: 0 } } }
          : {}),
      },
      include: {
        endereco: true,
        fotos: true,
        categoria: true,
        disponibilidades: { orderBy: [{ dia_semana: "asc" }, { hora_inicio: "asc" }] },
      },
    })

    return NextResponse.json({
      message: "Negócio atualizado com sucesso",
      negocio,
    })
  } catch (error) {
    console.log("ERRO EDITAR NEGOCIO:", error)

    return NextResponse.json(
      { error: "Erro ao atualizar negócio" },
      { status: 500 }
    )
  }
}