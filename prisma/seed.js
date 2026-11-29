const { PrismaClient } = require("@prisma/client")
const bcrypt = require("bcryptjs")

const prisma = new PrismaClient()

const categorias = [
  {
    nome: "Alimentação",
    descricao: "Restaurantes, lanches e comidas",
    icone: "🍔",
    imagem: "/categorias/alimentacao-futuro-v2.png",
    negocios: [
      ["Sabor da Vila", "Comida caseira preparada diariamente com ingredientes frescos.", "Cambuí", ["Prato executivo", 29.9], ["Marmita especial", 24.9]],
      ["Burger do Bairro", "Hambúrgueres artesanais, porções e combos para toda a família.", "Taquaral", ["X-Burger artesanal", 27.9], ["Combo da casa", 39.9]],
      ["Cantinho Mineiro", "Receitas mineiras tradicionais com aquele sabor de comida de família.", "Centro", ["Feijão tropeiro", 32.9], ["Frango com quiabo", 34.9]],
      ["Doce Encontro", "Bolos, doces e sobremesas feitos com muito carinho.", "Guanabara", ["Fatia de bolo", 12.9], ["Caixa de brigadeiros", 28.0]],
      ["Pizza da Praça", "Pizzas de fermentação natural com sabores clássicos e especiais.", "Barão Geraldo", ["Pizza margherita", 49.9], ["Pizza calabresa", 54.9]],
      ["Café da Esquina", "Cafés especiais, pães de fermentação natural e lanches rápidos.", "Centro", ["Café coado", 12.0], ["Pão na chapa", 16.0]],
      ["Sucos do Parque", "Sucos naturais, vitaminas e saladas de frutas.", "Parque Prado", ["Suco natural", 14.0], ["Vitamina completa", 18.0]],
      ["Confeitaria Flor de Liz", "Doces finos, bolos personalizados e mesas de festa.", "Nova Europa", ["Bolo de pote", 22.0], ["Cento de brigadeiro", 110.0]],
    ],
  },
  {
    nome: "Beleza",
    descricao: "Salões, barbearias e estética",
    icone: "💈",
    imagem: "/categorias/beleza-futuro-v2.png",
    negocios: [
      ["Studio Bella", "Cortes, escovas, coloração e cuidados completos para seus cabelos.", "Cambuí", ["Corte feminino", 65.0], ["Escova", 45.0]],
      ["Barbearia Central", "Corte masculino, barba e atendimento com hora marcada.", "Centro", ["Corte masculino", 40.0], ["Barba completa", 30.0]],
      ["Espaço Aurora", "Estética facial, massagens e tratamentos para renovar sua autoestima.", "Taquaral", ["Limpeza de pele", 90.0], ["Massagem relaxante", 110.0]],
      ["Nails & Cia", "Manicure, pedicure e nail art em um ambiente confortável.", "Bonfim", ["Manicure", 35.0], ["Alongamento em gel", 130.0]],
      ["Cachos da Lê", "Especialistas em cabelos cacheados, crespos e ondulados.", "Ouro Verde", ["Corte a seco", 75.0], ["Hidratação profunda", 85.0]],
      ["Salão Maria Bonita", "Cortes, hidratação e penteados para noivas e festas.", "Centro", ["Penteado festa", 180.0], ["Hidratação", 95.0]],
      ["Barbearia Vintage", "Corte clássico, barba desenhada e cuidado masculino.", "Taquaral", ["Corte clássico", 55.0], ["Barba desenhada", 40.0]],
      ["Pele & Ponto", "Design de sobrancelhas, cílios e maquiagem leve.", "Bonfim", ["Design de sobrancelhas", 45.0], ["Extensão de cílios", 160.0]],
    ],
  },
  {
    nome: "Informática",
    descricao: "Assistência técnica e tecnologia",
    icone: "💻",
    imagem: "/categorias/informatica-futuro-v2.png",
    negocios: [
      ["Tech Rápido", "Manutenção de computadores e notebooks com diagnóstico transparente.", "Centro", ["Formatação completa", 120.0], ["Limpeza preventiva", 90.0]],
      ["Cell Fix Campinas", "Conserto de celulares, troca de tela e acessórios.", "Cambuí", ["Troca de tela", 249.9], ["Película 3D", 35.0]],
      ["Byte Soluções", "Suporte de TI para pequenos negócios e profissionais autônomos.", "Taquaral", ["Suporte remoto", 80.0], ["Visita técnica", 150.0]],
      ["Gamer Lab", "Montagem, upgrade e manutenção de computadores gamer.", "Barão Geraldo", ["Montagem de PC", 250.0], ["Upgrade de memória", 180.0]],
      ["Info House", "Periféricos, acessórios e manutenção para sua rotina digital.", "Guanabara", ["Teclado sem fio", 89.9], ["Mouse ergonômico", 69.9]],
      ["Nerd da Esquina", "Conserto de eletrônicos e assistência técnica rápida.", "Centro", ["Diagnóstico", 60.0], ["Troca de bateria", 130.0]],
      ["TechLar", "Instalação de câmeras, redes Wi-Fi e automação residencial.", "Jardim Chapadão", ["Instalação de câmera", 180.0], ["Rede Wi-Fi", 220.0]],
      ["Conecta Campinas", "Vendas e configuração de equipamentos para home office.", "Barão Geraldo", ["Setup home office", 250.0], ["Instalação de impressora", 90.0]],
    ],
  },
  {
    nome: "Moda",
    descricao: "Roupas, calçados e acessórios",
    icone: "👗",
    imagem: "/categorias/moda-futuro-v2.png",
    negocios: [
      ["Boutique da Ana", "Moda feminina atual com peças selecionadas e atendimento personalizado.", "Cambuí", ["Vestido midi", 149.9], ["Blusa estampada", 79.9]],
      ["Estilo Urbano", "Roupas casuais e streetwear para todos os estilos.", "Centro", ["Camiseta oversized", 69.9], ["Calça cargo", 139.9]],
      ["Passo Certo", "Calçados confortáveis para o dia a dia e ocasiões especiais.", "Taquaral", ["Tênis casual", 189.9], ["Sandália feminina", 119.9]],
      ["Pequenos Encantos", "Moda infantil confortável, colorida e cheia de personalidade.", "Nova Europa", ["Conjunto infantil", 89.9], ["Vestido infantil", 99.9]],
      ["Acessórios da Vila", "Bolsas, bijuterias e acessórios para completar seu visual.", "Bonfim", ["Bolsa transversal", 109.9], ["Kit de brincos", 39.9]],
      ["Costura da Rose", "Ajustes, consertos e peças sob medida com acabamento caprichado.", "Centro", ["Ajuste de roupa", 45.0], ["Vestido sob medida", 320.0]],
      ["Brechó Chic", "Peças vintage, roupas de grife e acessórios selecionados.", "Cambuí", ["Vestido vintage", 189.9], ["Bolsa de couro", 229.9]],
      ["Moda Praia Vila", "Biquínis, maiôs e saídas de praia feitos em pequenos lotes.", "Parque Prado", ["Biquíni", 149.9], ["Saída de praia", 119.9]],
    ],
  },
  {
    nome: "Serviços",
    descricao: "Prestadores de serviço",
    icone: "🛠️",
    imagem: "/categorias/servicos-futuro-v2.png",
    negocios: [
      ["Elétrica Segura", "Instalações e reparos elétricos residenciais com segurança.", "Jardim Chapadão", ["Visita técnica", 100.0], ["Instalação de tomada", 75.0]],
      ["Repara Fácil", "Pequenos reparos, montagem de móveis e manutenção residencial.", "Taquaral", ["Montagem de móvel", 120.0], ["Reparo hidráulico", 110.0]],
      ["Limpa Bem", "Limpeza residencial e comercial com equipe de confiança.", "Centro", ["Faxina residencial", 180.0], ["Limpeza pós-obra", 450.0]],
      ["Pet Feliz", "Banho, tosa e cuidados especiais para seu melhor amigo.", "Cambuí", ["Banho completo", 65.0], ["Banho e tosa", 95.0]],
      ["Foto Memória", "Fotografia de eventos, famílias, produtos e ensaios especiais.", "Guanabara", ["Ensaio externo", 350.0], ["Fotos de produto", 280.0]],
      ["Pedreiro João & Filhos", "Construção, reformas, assentamento de pisos e pequenos reparos.", "Jardim Chapadão", ["Diária de pedreiro", 350.0], ["Assentamento de piso", 180.0]],
      ["Pintura & Cia", "Pintura residencial, texturas e acabamentos internos e externos.", "Ouro Verde", ["Pintura de cômodo", 450.0], ["Aplicação de textura", 280.0]],
      ["Jardim Verde", "Paisagismo, poda, manutenção de jardins e hortas.", "Sousas", ["Manutenção de jardim", 180.0], ["Projeto paisagístico", 350.0]],
    ],
  },
  {
    nome: "Artesanato",
    descricao: "Produtos artesanais",
    icone: "🧶",
    imagem: "/categorias/artesanato-futuro-v2.png",
    negocios: [
      ["Ateliê da Nanda", "Peças exclusivas em crochê feitas à mão e sob encomenda.", "Barão Geraldo", ["Bolsa de crochê", 120.0], ["Amigurumi", 85.0]],
      ["Cerâmica Raiz", "Cerâmicas utilitárias e decorativas produzidas artesanalmente.", "Sousas", ["Caneca artesanal", 65.0], ["Vaso decorativo", 110.0]],
      ["Velas & Afeto", "Velas aromáticas artesanais para tornar cada ambiente especial.", "Cambuí", ["Vela aromática", 49.9], ["Kit presenteável", 89.9]],
      ["Madeira Viva", "Decoração e utensílios em madeira de origem responsável.", "Joaquim Egídio", ["Tábua artesanal", 95.0], ["Porta-chaves", 55.0]],
      ["Papel com Arte", "Papelaria personalizada para festas, presentes e momentos únicos.", "Taquaral", ["Caderno personalizado", 59.9], ["Kit festa", 149.9]],
      ["Crochê da Vó", "Toalhas, mantas e acessórios de crochê feitos à mão.", "Centro", ["Manta de crochê", 160.0], ["Porta-copos", 45.0]],
      ["Marcenaria do Zé", "Móveis sob medida, restauração e peças em madeira maciça.", "Joaquim Egídio", ["Mesa sob medida", 850.0], ["Restauração de móvel", 320.0]],
      ["Sabão da Serra", "Sabonetes artesanais, óleos corporais e kits de presente.", "Sousas", ["Sabonete artesanal", 18.0], ["Kit presente", 75.0]],
    ],
  },
]

const coordenadasPorBairro = {
  "Cambuí": [-22.9014, -47.0493],
  "Taquaral": [-22.925, -47.07],
  "Centro": [-22.9056, -47.0608],
  "Guanabara": [-22.9258, -47.0122],
  "Barão Geraldo": [-22.817, -47.066],
  "Bonfim": [-22.923, -47.035],
  "Ouro Verde": [-22.956, -47.039],
  "Nova Europa": [-22.927, -47.04],
  "Jardim Chapadão": [-22.947, -47.006],
  "Sousas": [-22.856, -46.958],
  "Joaquim Egídio": [-22.839, -46.889],
  "Parque Prado": [-22.912, -47.02],
}

function coordenadasDoBairro(bairro, indice) {
  const base = coordenadasPorBairro[bairro] || coordenadasPorBairro.Centro
  const deslocamento = (indice % 7) * 0.0011
  return {
    latitude: Number((base[0] + deslocamento).toFixed(6)),
    longitude: Number((base[1] + deslocamento * 0.8).toFixed(6)),
  }
}

const disponibilidadesPadrao = [1, 2, 3, 4, 5, 6].flatMap((dia_semana) => [
  { dia_semana, hora_inicio: "09:00", hora_fim: "12:00" },
  { dia_semana, hora_inicio: "13:00", hora_fim: "18:00" },
])

function slug(texto) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/^\.|\.$/g, "")
}

async function main() {
  const senha = await bcrypt.hash("Senai1234", 10)
  const categoriasSalvas = new Map()

  for (const categoria of categorias) {
    const salva = await prisma.categoria.upsert({
      where: { nome: categoria.nome },
      update: { descricao: categoria.descricao, icone: categoria.icone },
      create: {
        nome: categoria.nome,
        descricao: categoria.descricao,
        icone: categoria.icone,
      },
    })
    categoriasSalvas.set(categoria.nome, salva)
  }

  const avaliadores = []
  for (let i = 1; i <= 5; i++) {
    const usuario = await prisma.usuario.upsert({
      where: { email: `cliente.teste${i}@ladavendinha.com` },
      update: { senha, nome: `Cliente Teste ${i}`, tipo: "cliente" },
      create: {
        nome: `Cliente Teste ${i}`,
        email: `cliente.teste${i}@ladavendinha.com`,
        senha,
        telefone: `(19) 98888-00${String(i).padStart(2, "0")}`,
        tipo: "cliente",
      },
    })
    avaliadores.push(usuario)
  }

  const proprietarios = []
  let indice = 0

  for (const categoria of categorias) {
    for (const dados of categoria.negocios) {
      indice++
      const [nome] = dados
      const email = `${slug(nome)}@ladavendinha.com`
      const proprietario = await prisma.usuario.upsert({
        where: { email },
        update: {
          nome: `Responsável ${nome}`,
          senha,
          tipo: "empreendedor",
        },
        create: {
          nome: `Responsável ${nome}`,
          email,
          senha,
          telefone: `(19) 9${String(80000000 + indice).padStart(8, "0")}`,
          tipo: "empreendedor",
          cnpj: String(10000000000000 + indice),
        },
      })
      proprietarios.push(proprietario)
    }
  }

  await prisma.negocio.deleteMany({
    where: { id_usuario: { in: proprietarios.map((usuario) => usuario.id_usuario) } },
  })

  indice = 0
  for (const categoria of categorias) {
    const categoriaSalva = categoriasSalvas.get(categoria.nome)

    for (const dados of categoria.negocios) {
      const [nome, descricao, bairro, produto1, produto2] = dados
      const proprietario = proprietarios[indice]
      const conjuntosDeNotas = [
        [5, 5, 5],
        [5, 5, 4],
        [5, 4, 4],
        [5, 5, 5],
        [5, 5, 4],
      ]
      const notas = conjuntosDeNotas[indice % conjuntosDeNotas.length]
      const media = notas.reduce((total, nota) => total + nota, 0) / notas.length
      indice++
      const imagemNegocio = `/api/imagem-negocio?nome=${encodeURIComponent(nome)}&categoria=${encodeURIComponent(categoria.nome)}&indice=${indice}&v=2`
      const aceitaAgendamento = ["Beleza", "Informática", "Moda", "Serviços", "Artesanato"].includes(categoria.nome)
      const coordenadas = coordenadasDoBairro(bairro, indice)

      const negocio = await prisma.negocio.create({
        data: {
          nome,
          descricao,
          telefone: proprietario.telefone,
          horario_funcionamento: "Segunda a sábado, das 9h às 19h",
          agendamento_ativo: aceitaAgendamento,
          status: "ativo",
          media_avaliacao: Number(media.toFixed(1)),
          id_usuario: proprietario.id_usuario,
          id_categoria: categoriaSalva.id_categoria,
          endereco: {
            create: {
              cep: "13010-001",
              rua: `Rua ${nome}`,
              numero: String(100 + indice),
              bairro,
              cidade: "Campinas",
              estado: "SP",
              latitude: coordenadas.latitude,
              longitude: coordenadas.longitude,
            },
          },
          disponibilidades: aceitaAgendamento ? { create: disponibilidadesPadrao } : undefined,
          fotos: { create: [{ url: imagemNegocio }] },
          produtos: {
            create: [
              {
                nome: produto1[0],
                descricao: `Produto em destaque do ${nome}.`,
                preco: produto1[1],
                status: "disponivel",
                imagem: imagemNegocio,
              },
              {
                nome: produto2[0],
                descricao: `Uma das opções mais procuradas no ${nome}.`,
                preco: produto2[1],
                status: "disponivel",
                imagem: imagemNegocio,
              },
            ],
          },
        },
      })

      await prisma.avaliacao.createMany({
        data: notas.map((nota, avaliadorIndex) => ({
          nota,
          comentario: nota === 5 ? "Atendimento excelente, recomendo!" : "Ótima experiência e bom atendimento.",
          id_usuario: avaliadores[avaliadorIndex].id_usuario,
          id_negocio: negocio.id_negocio,
        })),
      })
    }
  }

  console.log("Seed concluído:")
  console.log(`- ${await prisma.categoria.count()} categorias`)
  console.log(`- ${await prisma.negocio.count()} negócios no total`)
  console.log(`- ${await prisma.produto.count()} produtos no total`)
  console.log(`- ${await prisma.avaliacao.count()} avaliações no total`)
  console.log("Senha padrão das contas fictícias: Senai1234")
}

main()
  .catch((erro) => {
    console.error(erro)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
