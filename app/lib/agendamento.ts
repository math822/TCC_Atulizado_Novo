export const categoriasComAgendamento = [
  "Beleza",
  "Informática",
  "Moda",
  "Serviços",
  "Artesanato",
]

export function categoriaPermiteAgendamento(nome?: string | null) {
  if (!nome) return false

  const nomeNormalizado = nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()

  return categoriasComAgendamento.some(
    (categoria) =>
      categoria
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase() === nomeNormalizado
  )
}

export const statusAgendamento = {
  pendente: "Aguardando resposta",
  confirmado: "Confirmado",
  recusado: "Recusado",
  cancelado: "Cancelado",
  concluido: "Concluído",
} as const

export function podeAtualizarAgendamento(
  papel: "cliente" | "empreendedor",
  statusAtual: keyof typeof statusAgendamento,
  novoStatus: keyof typeof statusAgendamento
) {
  if (papel === "cliente") {
    return (statusAtual === "pendente" || statusAtual === "confirmado") && novoStatus === "cancelado"
  }

  if (statusAtual === "pendente") {
    return novoStatus === "confirmado" || novoStatus === "recusado"
  }

  if (statusAtual === "confirmado") {
    return novoStatus === "concluido" || novoStatus === "cancelado"
  }

  return false
}
