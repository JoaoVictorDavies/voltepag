# VoltePag!

Site institucional e shell PWA instalável do **VoltePag!** (`voltepag.com.br`), camada financeira, de controle operacional multi-CNPJ e de carteiras de licenciados do ecossistema **Volte** (`usevolte.com.br`).

> Esta etapa concentra UI/UX, navegação, interatividade com dados fictícios e instalação PWA. A VoltePag! **não é um banco**.

## Rotas

- `/` — Landing institucional com preview interativo desktop/mobile, integrações (`ô!fluxo`, `volte!sempre`, multiadquirentes/TEF) e instalação PWA (sem preços públicos).
- `/entrar` — Onboarding simulado em 3 etapas com smart routing por papel/CNPJs e atalhos de demonstração.
- `/app` — Shell PWA com seletor de contexto (`Minha Rede (Multi-CNPJ)`, unidade específica por CNPJ e `Carteira Licenciado`).
- `/app/conexoes` — Exclusivo do Dono: verificação de titularidade pelo Gmail para `ô!fluxo` e `volte!sempre`.
- `/app/equipe` — Exclusivo do Dono: convite e gestão de gerentes por CNPJ.
- `/app/assinaturas` — Exclusivo do Dono: status dos módulos e faturas por CNPJ.
- `/app/licenciado` — Área do Licenciado com abas (*Visão Geral*, *Carteira & Faturas* com drawer de split, *Extrato de Comissões* filtrado e *Relatórios* com exportação CSV e impressão/PDF A4).

## Scripts

```bash
npm install
npm run dev
npm run lint
npm run build
```

## Deploy

Projeto Next.js (App Router) pronto para importação direta na Vercel (`main`).

### Domínios e SEO

- Domínio canônico do site: `https://voltepag.com.br`.
- Adicione `voltepag.com.br`, `www.voltepag.com.br`, `voltepag.com` e `www.voltepag.com` em **Vercel → Project Settings → Domains**, vinculando-os ao ambiente de produção.
- Mantenha `voltepag.com.br` como domínio principal e configure os outros três para redirecionar permanentemente para ele. Use os registros DNS apresentados na tela Domains da Vercel ao configurar a zona DNS na HostGator; não remova registros de e-mail existentes.
- O projeto publica metadados Open Graph/Twitter, uma imagem social, `robots.txt` e `sitemap.xml`. A página institucional é indexável; o console de demonstração e a tela de acesso são marcados para não indexação.
- Após publicar e confirmar HTTPS/redirecionamentos, cadastre `https://voltepag.com.br/` no Google Search Console e envie `https://voltepag.com.br/sitemap.xml`.

O código não altera DNS nem configura as contas HostGator/Vercel. Esses passos precisam ser feitos nos painéis das contas que controlam o domínio e o projeto.
