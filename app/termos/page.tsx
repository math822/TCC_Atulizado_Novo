import type { Metadata } from "next"
import Navbar from "../../components/Navbar"
import Footer from "../../components/Footer"
import { CONTATO_PRIVACIDADE, VERSOES_LEGAIS } from "../lib/legal"

export const metadata: Metadata = {
  title: "Termos de Uso",
  description: "Regras, responsabilidades e condições de uso da plataforma Lá da Vendinha.",
  alternates: { canonical: "/termos" }
}

const secao = "text-2xl font-black"
const texto = "mt-4 leading-relaxed text-slate-600 dark:text-slate-300"

export default function TermosPage() {
  return (
    <main className="min-h-screen text-slate-950 dark:text-white">
      <Navbar />

      <section className="relative overflow-hidden border-b border-cyan-900/10 px-4 py-16 dark:border-cyan-300/10 sm:px-6">
        <div className="future-grid pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="relative mx-auto max-w-5xl">
          <span className="section-label">● Institucional</span>
          <h1 className="mt-5 text-4xl font-black tracking-tight md:text-5xl">Termos de Uso</h1>
          <p className="mt-5 text-lg text-slate-600 dark:text-slate-300">
            Condições para utilizar a plataforma Lá da Vendinha e seus recursos de descoberta, contato e agendamento.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-12">
        <div className="future-card space-y-10 rounded-3xl p-8 md:p-12">
          <section>
            <h2 className={secao}>1. Aceite e objeto</h2>
            <p className={texto}>
              Ao criar uma conta ou utilizar a Lá da Vendinha, o usuário declara ter lido e aceitado estes Termos e a Política de Privacidade. A plataforma conecta clientes e empreendedores locais, permitindo descobrir negócios, conhecer produtos e serviços, trocar mensagens e solicitar agendamentos.
            </p>
          </section>

          <section>
            <h2 className={secao}>2. Elegibilidade e cadastro</h2>
            <p className={texto}>
              O uso da plataforma é permitido apenas a pessoas com 18 anos ou mais e capacidade civil. O usuário deve fornecer informações verdadeiras, manter seus dados atualizados, proteger sua senha e comunicar qualquer uso não autorizado da conta. Cada pessoa responde pelas atividades realizadas em sua conta. A conta é pessoal e intransferível.
            </p>
          </section>

          <section>
            <h2 className={secao}>3. Regras de conduta</h2>
            <p className={texto}>
              É proibido usar a plataforma para atividades ilegais, fraude, discriminação, assédio, spam, engenharia social, tentativa de acesso não autorizado ou divulgação de conteúdo que viole direitos de terceiros. O usuário não deve tentar contornar limites, permissões ou mecanismos de segurança.
            </p>
          </section>

          <section>
            <h2 className={secao}>4. Conteúdo e avaliações</h2>
            <p className={texto}>
              O usuário é responsável pelo conteúdo que publica. Avaliações devem relatar experiências reais, não podem ser compradas, falsificadas ou usadas para atacar concorrentes. A plataforma poderá ocultar ou remover conteúdo ilegal, enganoso, ofensivo ou que viole estes Termos. O usuário mantém a titularidade do conteúdo e concede à plataforma uma licença não exclusiva, gratuita e limitada para armazená-lo, exibi-lo e utilizá-lo estritamente na operação dos recursos, enquanto o conteúdo estiver publicado.
            </p>
          </section>

          <section>
            <h2 className={secao}>5. Empreendedores e negócios</h2>
            <p className={texto}>
              O empreendedor declara ter autorização para cadastrar e divulgar o negócio, assume a responsabilidade pelas informações, preços, disponibilidade, qualidade e legalidade dos produtos e serviços e deve informar um CNPJ válido. A plataforma não certifica nem garante a existência, a qualidade ou a idoneidade dos negócios cadastrados.
            </p>
          </section>

          <section>
            <h2 className={secao}>6. Mensagens e privacidade</h2>
            <p className={texto}>
              As mensagens devem ser usadas para comunicação relacionada aos negócios e serviços. O usuário não deve publicar dados sensíveis de terceiros. O tratamento de dados pessoais segue a Política de Privacidade, que integra estes Termos.
            </p>
          </section>

          <section>
            <h2 className={secao}>7. Agendamentos</h2>
            <p className={texto}>
              Uma solicitação de agendamento não garante o atendimento: ela depende da confirmação do empreendedor. O cliente deve informar dados corretos e avisar com antecedência caso não possa comparecer. Cancelamentos e conflitos de horário serão comunicados pelos recursos da plataforma.
            </p>
          </section>

          <section>
            <h2 className={secao}>8. Pagamentos e Pix</h2>
            <p className={texto}>
              A Lá da Vendinha não processa pagamentos, não intermedeia transações financeiras e não garante a entrega de produtos ou serviços. Valores, formas de pagamento, chaves Pix, entregas, cancelamentos, estornos e reembolsos devem ser tratados diretamente entre cliente e empreendedor. O usuário deve confirmar os dados do beneficiário antes de transferir qualquer valor e responderá por informações de pagamento incorretas que fornecer.
            </p>
          </section>

          <section>
            <h2 className={secao}>9. Propriedade intelectual</h2>
            <p className={texto}>
              A marca, o layout e os elementos próprios da plataforma não podem ser copiados ou utilizados comercialmente sem autorização. O uso da plataforma não transfere ao usuário qualquer direito de propriedade intelectual da Lá da Vendinha ou de terceiros.
            </p>
          </section>

          <section>
            <h2 className={secao}>10. Suspensão e encerramento</h2>
            <p className={texto}>
              A plataforma poderá suspender ou encerrar contas que violem estes Termos, pratiquem fraude ou coloquem outros usuários em risco. O usuário também pode solicitar a exclusão de sua conta pelo canal de privacidade. O pedido será confirmado após a verificação de identidade, e os dados serão eliminados ou anonimizados, ressalvados os registros que devam ser mantidos por obrigação legal ou segurança.
            </p>
          </section>

          <section>
            <h2 className={secao}>11. Limitação de responsabilidade</h2>
            <p className={texto}>
              A plataforma oferece ferramentas de conexão e não participa da negociação entre as partes. Na extensão permitida pela legislação, não responde por perdas decorrentes de informações incorretas, mau atendimento, inadimplemento ou conflitos entre usuários e empreendedores. A disponibilidade pode ser afetada por manutenção, falhas técnicas ou serviços de terceiros. O usuário responde por danos causados pelo uso indevido da plataforma ou pela violação destes Termos.
            </p>
          </section>

          <section>
            <h2 className={secao}>12. Alterações e lei aplicável</h2>
            <p className={texto}>
              Estes Termos podem ser atualizados para acompanhar a evolução da plataforma e da legislação. Aplicam-se a legislação brasileira e, na falta de solução amigável, o foro da comarca do domicílio do usuário. A versão vigente estará sempre disponível nesta página, e alterações relevantes poderão exigir novo aceite.
            </p>
          </section>

          <section>
            <h2 className={secao}>13. Contato</h2>
            <p className={texto}>
              Dúvidas sobre estes Termos podem ser enviadas para{" "}
              <a className="ui-link-action inline-flex items-center gap-1 font-black text-cyan-700 underline dark:text-cyan-300" href={`mailto:${CONTATO_PRIVACIDADE}`}>{CONTATO_PRIVACIDADE}</a>.
            </p>
          </section>

          <div className="border-t border-cyan-900/10 pt-6 dark:border-cyan-300/10">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Versão {VERSOES_LEGAIS.termos_uso}. Última atualização: 29/11/2026.
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}
