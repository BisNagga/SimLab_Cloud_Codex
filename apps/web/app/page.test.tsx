import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import RootLayout from "./layout";
import HomePage from "./page";

describe("Página inicial", () => {
  it("identifica o objetivo educacional do laboratório", () => {
    const html = renderToStaticMarkup(<HomePage />);

    expect(html).toContain("<h1>Probabilidade e estatística</h1>");
    expect(html).toContain("dados sintéticos");
  });

  it("identifica o idioma, oferece atalho ao conteúdo e exibe o aviso de escopo", () => {
    const html = renderToStaticMarkup(
      <RootLayout>
        <HomePage />
      </RootLayout>,
    );

    expect(html).toContain('<html lang="pt-BR">');
    expect(html).toContain('href="#conteudo"');
    expect(html).toContain('<main id="conteudo"');
    expect(html).toContain(
      "Uso educacional gratuito. Sem dinheiro, prêmios ou resgate.",
    );
  });
});
