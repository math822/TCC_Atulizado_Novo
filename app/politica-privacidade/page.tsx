import type { Metadata } from "next"
import Navbar from "../../components/Navbar"
import Footer from "../../components/Footer"
import { CONTATO_PRIVACIDADE, VERSOES_LEGAIS } from "../lib/legal"

export const metadata: Metadata = {
  title: "Política de Privacidade",
  description: "Como a Lá da Vendinha coleta, usa, compartilha e protege dados pessoais.",
  alternates: { canonical: "/politica-privacidade" }
}

const secao = "text-2xl font-black"
const texto = "mt-4 leading-relaxed text-slate-600 dark:text-slate-300"

export default function PoliticaPrivacidadePage() {
  return (
    <main className="min-h-screen text-slate-950 dark:text-white">
      <Navbar />

      <section className="relative overflow-hidden border-b border-cyan-900/10 px-4 py-16 dark:border-cyan-300/10 sm:px-6">
        <div className="future-grid pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-orange-400/20 blur-3xl" />
        <div className="relative mx-auto max-w-5xl">
          <span className="section-label">● Institucional</span>
          <h1 className="mt-5 text-4xl font-black tracking-tight md:text-5xl">Política de Privacidade</h1>
          <p className="mt-5 text-lg text-slate-600 dark:text-slate-300">
            Esta política explica, de forma clara, como a Lá da Vendinha trata dados pessoais em conformidade com a Lei Geral de Proteção de Dados (LGPD).
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-12">
        <div className="future-card space-y-10 rounded-3xl p-8 md:p-12">
          <section>
            <h2 className={secao}>1. Controlador e canal de privacidade</h2>
            <p className={texto}>
              O controlador dos dados tratados nesta plataforma é o projeto Lá da Vendinha, projeto educacional desenvolvido no SENAI. Dúvidas, solicitações de direitos e pedidos relacionados a dados pessoais podem ser enviados ao encarregado pelo e-mail{" "}
              <a className="ui-link-action inline-flex items-center gap-1 font-black text-cyan-700 underline dark:text-cyan-300" href={`mailto:${CONTATO_PRIVACIDADE}`}>{CONTATO_PRIVACIDADE}</a>.
            </p>
          </section>

          <section>
            <h2 className={secao}>2. Dados pessoais tratados</h2>
            <p className={texto}>A plataforma pode tratar os seguintes dados:</p>
            <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-slate-600 dark:text-slate-300">
              <li>cadastro: nome, e-mail, telefone, senha protegida por hash, tipo de conta e CNPJ de empreendedores;</li>
              <li>login com Google: nome, e-mail e foto de perfil fornecidos pelo Google;</li>
              <li>conteúdo enviado: dados de negócios, produtos, fotos, avaliações, comentários e mensagens;</li>
              <li>agendamentos: serviço, data, horário e observações informadas pelo cliente;</li>
              <li>localização aproximada, somente quando o usuário autoriza o uso do recurso de localização;</li>
              <li>dados técnicos necessários à segurança, como endereço IP, registros de acesso e identificadores de sessão;</li>
              <li>preferências locais de interface, como tema e cidade salvas no armazenamento local do navegador (localStorage).</li>
            </ul>
            <p className={texto}>
              Não publique dados sensíveis, como informações de saúde, biometria, origem racial, convicções religiosas ou políticas, dados de crianças e informações bancárias de terceiros. Conteúdos públicos e mensagens podem ser vistos por outras pessoas.
            </p>
          </section>

          <section>
            <h2 className={secao}>3. Finalidades e bases legais</h2>
            <p className={texto}>
              O tratamento é realizado conforme a finalidade e a base legal aplicável:
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-slate-600 dark:text-slate-300">
              <li><strong>execução do contrato</strong>: criar e manter a conta, autenticar o usuário, exibir negócios e produtos, permitir mensagens e gerenciar agendamentos;</li>
              <li><strong>consentimento</strong>: aceitar os Termos e esta Política, usar localização aproximada e enviar comunicações opcionais;</li>
              <li><strong>legítimo interesse</strong>: prevenir fraudes, abusos e acessos não autorizados, respeitando os direitos do titular;</li>
              <li><strong>cumprimento de obrigação legal</strong>: atender exigências regulatórias, judiciais ou de proteção de direitos.</li>
            </ul>
          </section>

          <section>
            <h2 className={secao}>4. Compartilhamento e operadores</h2>
            <p className={texto}>
              Não vendemos dados pessoais. Para operar a plataforma, podem atuar como operadores os provedores de hospedagem e banco de dados, o Google para login e mapas, o serviço de armazenamento de imagens e o provedor de e-mail transacional. Esses provedores recebem apenas os dados necessários para prestar seus serviços e estão sujeitos a obrigações de segurança e confidencialidade.
            </p>
            <p className={texto}>
              Alguns operadores podem processar ou armazenar dados fora do Brasil. Nesses casos, a transferência internacional busca observar a LGPD e as cláusulas contratuais e garantias aplicáveis, com acesso restrito às pessoas e aos sistemas necessários.
            </p>
          </section>

          <section>
            <h2 className={secao}>5. Cookies e localização</h2>
            <p className={texto}>
              Utilizamos cookies essenciais para manter a sessão, proteger formulários e registrar a preferência sobre cookies. Não utilizamos cookies publicitários. O recurso “Usar minha localização” solicita autorização do navegador; se a permissão for negada, o usuário ainda pode pesquisar e informar a cidade manualmente. Tema e cidade também podem ser salvos no localStorage do navegador; esses dados permanecem no dispositivo e podem ser removidos nas configurações do navegador.
            </p>
          </section>

          <section>
            <h2 className={secao}>6. Mensagens, avaliações e agendamentos</h2>
            <p className={texto}>
              Mensagens enviadas a um negócio ficam acessíveis ao cliente e ao empreendedor envolvidos. Avaliações e comentários públicos podem ser exibidos para outros usuários. Dados de agendamento são usados para organizar o atendimento e podem ser compartilhados apenas entre o cliente, o empreendedor e os operadores necessários.
            </p>
          </section>

          <section>
            <h2 className={secao}>7. Retenção e eliminação</h2>
            <p className={texto}>
              Os dados de conta são mantidos enquanto a conta estiver ativa e, após o encerramento, pelo prazo necessário ao cumprimento de obrigações legais, prevenção de fraudes e exercício regular de direitos. Tokens de recuperação de senha expiram em 1 hora. Registros técnicos de segurança são mantidos pelo tempo necessário à investigação de incidentes. Cópias de backup podem permanecer por período residual de segurança e serão eliminadas conforme o ciclo de rotação dos operadores.
            </p>
          </section>

          <section>
            <h2 className={secao}>8. Direitos do titular</h2>
            <p className={texto}>
              Nos termos do art. 18 da LGPD, o titular pode solicitar confirmação do tratamento, acesso, correção, anonimização, bloqueio, eliminação, portabilidade, informação sobre compartilhamento e revogação de consentimento. A solicitação deve ser enviada ao canal de privacidade, com confirmação de identidade e descrição do pedido. Ela será analisada e respondida em até 15 dias. A revogação não retroage sobre tratamentos já realizados, e alguns dados podem ser mantidos quando houver obrigação legal ou necessidade de segurança.
            </p>
          </section>

          <section>
            <h2 className={secao}>9. Segurança</h2>
            <p className={texto}>
              Adotamos medidas técnicas e administrativas para reduzir riscos de acesso não autorizado, perda e alteração de dados, incluindo senhas com hash, sessões protegidas, validação no servidor e controle de permissões. Nenhum sistema é totalmente imune a incidentes; em caso de violação relevante, as medidas legais de comunicação serão adotadas.
            </p>
          </section>

          <section>
            <h2 className={secao}>10. Crianças e adolescentes</h2>
            <p className={texto}>
              A criação de contas é destinada a pessoas com 18 anos ou mais. Não coletamos intencionalmente dados de menores de 18 anos. Se identificado cadastro de menor, a conta e os dados associados poderão ser excluídos.
            </p>
          </section>

          <section>
            <h2 className={secao}>11. Alterações desta política</h2>
            <p className={texto}>
              Esta política pode ser atualizada para refletir mudanças na plataforma ou na legislação. A versão vigente e sua data de atualização estarão sempre disponíveis nesta página. Alterações relevantes poderão exigir novo aceite.
            </p>
            <p className={texto}>
              Histórico resumido: versão {VERSOES_LEGAIS.politica_privacidade}, publicada em 29/11/2026, com detalhamento das finalidades, bases legais, operadores, retenção, direitos e procedimentos de privacidade.
            </p>
          </section>

          <div className="border-t border-cyan-900/10 pt-6 dark:border-cyan-300/10">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Versão {VERSOES_LEGAIS.politica_privacidade}. Última atualização: 29/11/2026.
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}
