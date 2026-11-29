import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Toaster } from "react-hot-toast"
import { Providers } from "./providers"
import SiteEffects from "../components/SiteEffects"
import Confirmar from "../components/Confirmar"
import CookieBanner from "../components/CookieBanner"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://ladavendinha-tcc.vercel.app"

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Lá da Vendinha | Negócios locais",
    template: "%s | Lá da Vendinha"
  },
  description: "Descubra negócios, produtos e serviços locais. Cadastre seu empreendimento, converse e agende atendimentos no Lá da Vendinha.",
  applicationName: "Lá da Vendinha",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Lá da Vendinha",
    title: "Lá da Vendinha | Negócios locais",
    description: "Descubra negócios, produtos e serviços locais perto de você.",
    url: "/",
    images: [{ url: "/marca.png", alt: "Lá da Vendinha" }]
  },
  twitter: {
    card: "summary_large_image",
    title: "Lá da Vendinha | Negócios locais",
    description: "Descubra negócios, produtos e serviços locais perto de você.",
    images: ["/marca.png"]
  },
  robots: { index: true, follow: true }
}

// Cor da barra de status no celular e no app Android (WebView).
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ea580c"
}

export default function RootLayout({
  children
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-br" suppressHydrationWarning>
      <body className={`${inter.variable} bg-white dark:bg-slate-950 text-gray-900 dark:text-gray-100 transition-colors duration-300 antialiased`}>
        <Providers>
          <SiteEffects />
          <a
            href="#conteudo-principal"
            className="sr-only z-[200] rounded-2xl bg-cyan-800 px-5 py-3 font-black text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
          >
            Pular para o conteúdo
          </a>
          <div id="conteudo-principal" tabIndex={-1} className="outline-none">
            {children}
          </div>

          <CookieBanner />
          <Confirmar />

          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: "var(--ui-surface-strong)",
                color: "var(--ui-text)",
                border: "1px solid var(--ui-line)",
                boxShadow: "var(--ui-shadow)",
                borderRadius: "20px",
                padding: "16px",
                fontWeight: "700"
              },
              success: {
                iconTheme: {
                  primary: "#ea580c",
                  secondary: "#fff"
                }
              }
            }}
          />
        </Providers>
      </body>
    </html>
  )
}