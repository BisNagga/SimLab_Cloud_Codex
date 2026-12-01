import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "SimLab Cloud",
  description:
    "Laboratório educacional gratuito de probabilidade e estatística.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <a className="skip-link" href="#conteudo">
          Ir para o conteúdo
        </a>
        <header className="site-header">
          <div className="container">SimLab Cloud</div>
        </header>
        <main id="conteudo" className="container" tabIndex={-1}>
          {children}
        </main>
        <footer className="site-footer">
          <p className="container">
            Uso educacional gratuito. Sem dinheiro, prêmios ou resgate.
          </p>
        </footer>
      </body>
    </html>
  );
}
