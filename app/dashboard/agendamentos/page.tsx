import Navbar from "../../../components/Navbar"
import Footer from "../../../components/Footer"
import ListaAgendamentos from "../../../components/ListaAgendamentos"

export const metadata = {
  title: "Agenda de atendimentos | Lá da Vendinha",
}

export default async function AgendaEmpreendedorPage({
  searchParams,
}: {
  searchParams: Promise<{ id_negocio?: string }>
}) {
  const { id_negocio } = await searchParams

  return (
    <main className="min-h-screen text-slate-950 dark:text-white">
      <Navbar />

      <section className="relative overflow-hidden border-b border-cyan-900/10 px-4 py-14 dark:border-cyan-300/10 sm:px-6">
        <div className="future-grid pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -right-24 top-0 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="relative mx-auto max-w-5xl">
          <span className="section-label">● Painel do empreendedor</span>
          <h1 className="mt-5 text-4xl font-black tracking-tight md:text-5xl">Agenda de atendimentos</h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-600 dark:text-slate-300">
            Analise as solicitações, confirme os horários e acompanhe os atendimentos dos seus negócios.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <ListaAgendamentos papel="empreendedor" idNegocio={id_negocio} />
      </section>

      <Footer />
    </main>
  )
}
