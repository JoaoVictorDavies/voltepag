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
