export type UserRole = "owner" | "manager" | "accountant" | "licensee";

export type DemoScenario =
  | "owner_zero"
  | "owner_single"
  | "owner_multi"
  | "manager"
  | "accountant"
  | "licensee";

export type OwnerContextId = "network" | "unit-jardins" | "unit-moema" | "unit-pinheiros" | "licensee";

export type EcosystemAppId = "ofluxo" | "voltesempre";

export type ConnectionStatus =
  | "available"
  | "verifying"
  | "connected"
  | "email_mismatch";

export type ManagerStatus = "Ativo" | "Pendente" | "Pausado";

export type SubscriptionStatus = "Ativa" | "Em revisão" | "Pendente";

export type LicenseeStoreStatus = "Ativa" | "Pendente de pagamento" | "Cancelada";

export type PayoutStatus = "Agendado" | "Em split" | "Liquidado" | "Retido";

export type CommissionType = "Setup" | "Recorrência %";

export interface UnitCnpj {
  id: "unit-jardins" | "unit-moema" | "unit-pinheiros";
  shortName: string;
  legalName: string;
  cnpj: string;
  cityState: string;
  segment: string;
  systems: string[];
  netOperationalValue: number;
  receivablesValue: number;
  tefConciliatedPct: number;
  pendingItems: number;
  lastSyncAt: string;
  dailyEvents: Array<{
    id: string;
    date: string;
    title: string;
    source: string;
    amount: number;
    kind: "in" | "out" | "sync";
    status: "Liquidado" | "Conciliado" | "Agendado" | "Pendente";
  }>;
  closingChecklist: Array<{
    id: string;
    label: string;
    done: boolean;
  }>;
}

export interface AppConnection {
  id: EcosystemAppId;
  name: string;
  tagline: string;
  description: string;
  status: ConnectionStatus;
  verifiedEmail: string | null;
  mismatchAttemptEmail: string | null;
  syncedUnitsCount: number;
  lastCheckedAt: string | null;
  capabilities: string[];
}

export interface TeamManager {
  id: string;
  name: string;
  email: string;
  unitId: UnitCnpj["id"];
  status: ManagerStatus;
  invitedAt: string;
  lastAccess: string;
}

export interface UnitSubscription {
  unitId: UnitCnpj["id"];
  planName: string;
  status: SubscriptionStatus;
  modules: string[];
  renewalDate: string;
  billingCycle: "Mensal";
  monthlyAmount: number;
  paymentMethod: string;
}

export interface OwnerInvoice {
  id: string;
  code: string;
  unitId: UnitCnpj["id"];
  competence: string;
  dueDate: string;
  amount: number;
  status: "Paga" | "Em aberto" | "Em revisão";
  items: Array<{ label: string; amount: number }>;
  notes: string;
}

export interface SplitLine {
  label: string;
  party: "Licenciado" | "Volte";
  kind: "Setup" | "Recorrência %" | "Operacional";
  percent?: number;
  amount: number;
}

export interface LicenseeInvoice {
  id: string;
  code: string;
  clientId: string;
  competence: string;
  dueDate: string;
  dueLabel: string;
  dueTone: "positive" | "warning" | "info" | "danger" | "neutral";
  totalAmount: number;
  payoutStatus: PayoutStatus;
  expectedPayoutDate: string;
  splitBreakdown: SplitLine[];
  notes: string;
}

export interface LicenseeClient {
  id: string;
  companyName: string;
  cnpj: string;
  cityState: string;
  status: LicenseeStoreStatus;
  activePlan: string;
  modules: string[];
  recurrencePct: number;
  latestInvoice: LicenseeInvoice;
}

export interface CommissionEntry {
  id: string;
  date: string;
  period: "2026-10" | "2026-11" | "2026-12";
  clientId: string;
  clientName: string;
  invoiceCode: string;
  type: CommissionType;
  percentApplied: number | null;
  amount: number;
  status: PayoutStatus;
}

export interface MonthlyReportRow {
  period: "2026-07" | "2026-08" | "2026-09" | "2026-10" | "2026-11" | "2026-12";
  label: string;
  activeStores: number;
  setupReceived: number;
  recurrenceLiquidated: number;
  recurrenceProjected: number;
  invoicesSettledPct: number;
}

export const OWNER_PROFILE = {
  name: "Camila Nogueira",
  email: "camila.nogueira@gmail.com",
  networkName: "Rede Brisa Urbana",
};

export const MANAGER_PROFILE = {
  name: "Lucas Ferreira",
  email: "lucas.ferreira@gmail.com",
  assignedUnitId: "unit-moema" as const,
};

export const ACCOUNTANT_PROFILE = {
  name: "Equipe Contábil Demo",
  email: "contabilidade.demo@example.com",
};

export const LICENSEE_PROFILE = {
  name: "Rafael Peixoto",
  email: "rafael.peixoto@gmail.com",
  portfolioName: "Carteira Regional Sul/Sudeste",
};

export const MOCK_UNITS: UnitCnpj[] = [
  {
    id: "unit-jardins",
    shortName: "Matriz Jardins",
    legalName: "Brisa Urbana — Matriz Jardins",
    cnpj: "41.829.304/0001-12",
    cityState: "São Paulo / SP",
    segment: "Café & Empório",
    systems: ["ô!fluxo", "volte!sempre", "TEF"],
    netOperationalValue: 14820.4,
    receivablesValue: 31450.85,
    tefConciliatedPct: 99.4,
    pendingItems: 1,
    lastSyncAt: "Há 4 min",
    dailyEvents: [
      {
        id: "ev-j1",
        date: "2026-12-29",
        title: "Liquidação lote TEF — Crédito à vista",
        source: "Multiadquirente A",
        amount: 6420.1,
        kind: "in",
        status: "Liquidado",
      },
      {
        id: "ev-j2",
        date: "2026-12-29",
        title: "Sincronização de fechamento diário",
        source: "ô!fluxo",
        amount: 0,
        kind: "sync",
        status: "Conciliado",
      },
      {
        id: "ev-j3",
        date: "2026-12-28",
        title: "Lote Pix operacional — Caixa 01/02",
        source: "volte!sempre",
        amount: 4180.5,
        kind: "in",
        status: "Conciliado",
      },
      {
        id: "ev-j4",
        date: "2026-12-28",
        title: "Taxa administrativa TEF consolidada",
        source: "TEF Multi-rede",
        amount: -194.2,
        kind: "out",
        status: "Liquidado",
      },
    ],
    closingChecklist: [
      { id: "cj1", label: "Conferir lote Pix do turno da manhã", done: true },
      { id: "cj2", label: "Validar divergência de centavos TEF", done: true },
      { id: "cj3", label: "Aprovar fechamento consolidado do caixa", done: false },
    ],
  },
  {
    id: "unit-moema",
    shortName: "Unidade Moema",
    legalName: "Brisa Urbana — Unidade Moema",
    cnpj: "41.829.304/0002-01",
    cityState: "São Paulo / SP",
    segment: "Varejo Conveniência",
    systems: ["volte!sempre", "TEF"],
    netOperationalValue: 9640.75,
    receivablesValue: 18920.3,
    tefConciliatedPct: 98.7,
    pendingItems: 2,
    lastSyncAt: "Há 7 min",
    dailyEvents: [
      {
        id: "ev-m1",
        date: "2026-12-29",
        title: "Liquidação lote TEF — Débito",
        source: "Multiadquirente B",
        amount: 3890.4,
        kind: "in",
        status: "Liquidado",
      },
      {
        id: "ev-m2",
        date: "2026-12-29",
        title: "Conferência de turno — Caixa Principal",
        source: "volte!sempre",
        amount: 2110.25,
        kind: "in",
        status: "Conciliado",
      },
      {
        id: "ev-m3",
        date: "2026-12-28",
        title: "Previsão recebível parcelado (30d)",
        source: "Multiadquirente A",
        amount: 5400.0,
        kind: "in",
        status: "Agendado",
      },
      {
        id: "ev-m4",
        date: "2026-12-28",
        title: "Ajuste pendente de NSU #88412",
        source: "TEF Multi-rede",
        amount: -145.9,
        kind: "out",
        status: "Pendente",
      },
    ],
    closingChecklist: [
      { id: "cm1", label: "Fechar conferência do terminal TEF 02", done: true },
      { id: "cm2", label: "Revisar comprovante do NSU #88412", done: false },
      { id: "cm3", label: "Confirmar envio do resumo ao Dono", done: false },
    ],
  },
  {
    id: "unit-pinheiros",
    shortName: "Quiosque Pinheiros",
    legalName: "Brisa Urbana — Quiosque Pinheiros",
    cnpj: "41.829.304/0003-84",
    cityState: "São Paulo / SP",
    segment: "Food Service Express",
    systems: ["ô!fluxo", "TEF"],
    netOperationalValue: 5390.15,
    receivablesValue: 9740.6,
    tefConciliatedPct: 97.9,
    pendingItems: 1,
    lastSyncAt: "Há 12 min",
    dailyEvents: [
      {
        id: "ev-p1",
        date: "2026-12-29",
        title: "Lote Pix integrado — Pedidos balcão",
        source: "ô!fluxo",
        amount: 1940.8,
        kind: "in",
        status: "Conciliado",
      },
      {
        id: "ev-p2",
        date: "2026-12-28",
        title: "Liquidação crédito à vista",
        source: "Multiadquirente B",
        amount: 2780.2,
        kind: "in",
        status: "Liquidado",
      },
      {
        id: "ev-p3",
        date: "2026-12-28",
        title: "Checagem de assinatura da unidade",
        source: "VoltePag!",
        amount: 0,
        kind: "sync",
        status: "Pendente",
      },
    ],
    closingChecklist: [
      { id: "cp1", label: "Conferir pedidos encerrados no ô!fluxo", done: true },
      { id: "cp2", label: "Validar repasse do fim de semana", done: false },
    ],
  },
];

export const INITIAL_CONNECTIONS: AppConnection[] = [
  {
    id: "ofluxo",
    name: "ô!fluxo",
    tagline: "Operação food service, mesas, comandas e entrega",
    description:
      "Vincula CNPJs de restaurantes, cafeterias e quiosques à camada VoltePag! validando a titularidade pelo Gmail do dono.",
    status: "connected",
    verifiedEmail: OWNER_PROFILE.email,
    mismatchAttemptEmail: null,
    syncedUnitsCount: 2,
    lastCheckedAt: "29/12/2026 às 14:22",
    capabilities: [
      "Sincronização de CNPJs vinculados ao titular",
      "Leitura operacional de fechamentos e lotes",
      "Mapeamento de módulos ativos por loja",
    ],
  },
  {
    id: "voltesempre",
    name: "volte!sempre",
    tagline: "PDV, estoque, varejo multi-caixa e frente de loja",
    description:
      "Conecta lojas de varejo ao painel consolidado com verificação de e-mail do dono e conciliação de adquirentes/TEF.",
    status: "available",
    verifiedEmail: null,
    mismatchAttemptEmail: null,
    syncedUnitsCount: 0,
    lastCheckedAt: null,
    capabilities: [
      "Descoberta automática de matriz e filiais",
      "Consolidação de recebíveis e status TEF",
      "Base única para gestão de gerentes por CNPJ",
    ],
  },
];

export const INITIAL_MANAGERS: TeamManager[] = [
  {
    id: "mgr-1",
    name: "Lucas Ferreira",
    email: "lucas.ferreira@gmail.com",
    unitId: "unit-moema",
    status: "Ativo",
    invitedAt: "2026-10-14",
    lastAccess: "Hoje às 09:42",
  },
  {
    id: "mgr-2",
    name: "Mariana Duarte",
    email: "mariana.duarte@gmail.com",
    unitId: "unit-jardins",
    status: "Pendente",
    invitedAt: "2026-12-27",
    lastAccess: "Aguardando aceite",
  },
  {
    id: "mgr-3",
    name: "Thiago Bastos",
    email: "thiago.bastos@gmail.com",
    unitId: "unit-pinheiros",
    status: "Pausado",
    invitedAt: "2026-08-05",
    lastAccess: "12/12/2026 às 18:10",
  },
];

export const MOCK_SUBSCRIPTIONS: UnitSubscription[] = [
  {
    unitId: "unit-jardins",
    planName: "Operação Integrada Multi-Módulo",
    status: "Ativa",
    modules: ["ô!fluxo", "volte!sempre", "Conciliação TEF"],
    renewalDate: "2027-01-10",
    billingCycle: "Mensal",
    monthlyAmount: 890.0,
    paymentMethod: "Carteira VoltePag! / Pix recorrente",
  },
  {
    unitId: "unit-moema",
    planName: "Varejo Multi-Caixa",
    status: "Em revisão",
    modules: ["volte!sempre", "Conciliação TEF"],
    renewalDate: "2027-01-05",
    billingCycle: "Mensal",
    monthlyAmount: 540.0,
    paymentMethod: "Boleto / Pix empresarial",
  },
  {
    unitId: "unit-pinheiros",
    planName: "Food Service Express",
    status: "Pendente",
    modules: ["ô!fluxo", "TEF"],
    renewalDate: "2027-01-03",
    billingCycle: "Mensal",
    monthlyAmount: 420.0,
    paymentMethod: "Aguardando confirmação",
  },
];

export const MOCK_OWNER_INVOICES: OwnerInvoice[] = [
  {
    id: "oi-1",
    code: "VP-RD-2026-1209",
    unitId: "unit-jardins",
    competence: "Dez/2026",
    dueDate: "2026-12-10",
    amount: 890.0,
    status: "Paga",
    items: [
      { label: "Módulo ô!fluxo — Matriz Jardins", amount: 380.0 },
      { label: "Módulo volte!sempre — Matriz Jardins", amount: 340.0 },
      { label: "Camada Conciliação TEF", amount: 170.0 },
    ],
    notes: "Liquidação confirmada automaticamente na competência.",
  },
  {
    id: "oi-2",
    code: "VP-RD-2026-1214",
    unitId: "unit-moema",
    competence: "Dez/2026",
    dueDate: "2027-01-05",
    amount: 540.0,
    status: "Em revisão",
    items: [
      { label: "Módulo volte!sempre — Unidade Moema", amount: 390.0 },
      { label: "Camada Conciliação TEF", amount: 150.0 },
    ],
    notes: "Revisão de aditivo por inclusão de terminal TEF adicional.",
  },
  {
    id: "oi-3",
    code: "VP-RD-2026-1218",
    unitId: "unit-pinheiros",
    competence: "Dez/2026",
    dueDate: "2027-01-03",
    amount: 420.0,
    status: "Em aberto",
    items: [
      { label: "Módulo ô!fluxo — Quiosque Pinheiros", amount: 290.0 },
      { label: "Camada TEF Multi-rede", amount: 130.0 },
    ],
    notes: "Disponível para liquidação até a data de vencimento.",
  },
];

export const MOCK_LICENSEE_CLIENTS: LicenseeClient[] = [
  {
    id: "cli-aurora",
    companyName: "Padaria Aurora do Sul Ltda.",
    cnpj: "52.104.881/0001-40",
    cityState: "Curitiba / PR",
    status: "Ativa",
    activePlan: "Operação Integrada",
    modules: ["ô!fluxo", "volte!sempre", "TEF"],
    recurrencePct: 20,
    latestInvoice: {
      id: "linv-1201",
      code: "VP-2026-1201",
      clientId: "cli-aurora",
      competence: "Dez/2026",
      dueDate: "2027-01-03",
      dueLabel: "Vence em 5 dias",
      dueTone: "warning",
      totalAmount: 1990.0,
      payoutStatus: "Em split",
      expectedPayoutDate: "2027-01-05",
      notes:
        "Primeira competência com setup de implantação concluído somado à recorrência mensal.",
      splitBreakdown: [
        {
          label: "Setup / implantação da unidade",
          party: "Licenciado",
          kind: "Setup",
          amount: 1200.0,
        },
        {
          label: "Recorrência do licenciado (20% sobre mensalidade)",
          party: "Licenciado",
          kind: "Recorrência %",
          percent: 20,
          amount: 158.0,
        },
        {
          label: "Parcela operacional e plataforma Volte",
          party: "Volte",
          kind: "Operacional",
          percent: 80,
          amount: 632.0,
        },
      ],
    },
  },
  {
    id: "cli-valeverde",
    companyName: "Mercado Vale Verde Comércio Ltda.",
    cnpj: "38.742.190/0001-75",
    cityState: "Campinas / SP",
    status: "Ativa",
    activePlan: "Varejo Multi-Caixa",
    modules: ["volte!sempre", "TEF"],
    recurrencePct: 20,
    latestInvoice: {
      id: "linv-1202",
      code: "VP-2026-1202",
      clientId: "cli-valeverde",
      competence: "Dez/2026",
      dueDate: "2027-01-09",
      dueLabel: "Em aberto (11 dias)",
      dueTone: "info",
      totalAmount: 850.0,
      payoutStatus: "Agendado",
      expectedPayoutDate: "2027-01-12",
      notes: "Mensalidade regular em ciclo ativo de faturamento.",
      splitBreakdown: [
        {
          label: "Recorrência do licenciado (20%)",
          party: "Licenciado",
          kind: "Recorrência %",
          percent: 20,
          amount: 170.0,
        },
        {
          label: "Parcela operacional e plataforma Volte",
          party: "Volte",
          kind: "Operacional",
          percent: 80,
          amount: 680.0,
        },
      ],
    },
  },
  {
    id: "cli-mirante",
    companyName: "Cantina Mirante Paulista Ltda.",
    cnpj: "61.319.402/0001-28",
    cityState: "Santos / SP",
    status: "Pendente de pagamento",
    activePlan: "Food Service",
    modules: ["ô!fluxo"],
    recurrencePct: 18,
    latestInvoice: {
      id: "linv-1194",
      code: "VP-2026-1194",
      clientId: "cli-mirante",
      competence: "Dez/2026",
      dueDate: "2026-12-25",
      dueLabel: "Em atraso (4 dias)",
      dueTone: "danger",
      totalAmount: 650.0,
      payoutStatus: "Retido",
      expectedPayoutDate: "Após compensação",
      notes:
        "Repasse retido preventivamente até a liquidação da fatura pelo cliente.",
      splitBreakdown: [
        {
          label: "Recorrência do licenciado (18%)",
          party: "Licenciado",
          kind: "Recorrência %",
          percent: 18,
          amount: 117.0,
        },
        {
          label: "Parcela operacional e plataforma Volte",
          party: "Volte",
          kind: "Operacional",
          percent: 82,
          amount: 533.0,
        },
      ],
    },
  },
  {
    id: "cli-serraclara",
    companyName: "Empório Serra Clara Ltda.",
    cnpj: "47.908.513/0001-63",
    cityState: "Florianópolis / SC",
    status: "Ativa",
    activePlan: "Essencial",
    modules: ["volte!sempre"],
    recurrencePct: 20,
    latestInvoice: {
      id: "linv-1205",
      code: "VP-2026-1205",
      clientId: "cli-serraclara",
      competence: "Dez/2026",
      dueDate: "2027-01-12",
      dueLabel: "Vence em 14 dias",
      dueTone: "positive",
      totalAmount: 550.0,
      payoutStatus: "Agendado",
      expectedPayoutDate: "2027-01-14",
      notes: "Contrato regular com histórico adimplente nos últimos 5 ciclos.",
      splitBreakdown: [
        {
          label: "Recorrência do licenciado (20%)",
          party: "Licenciado",
          kind: "Recorrência %",
          percent: 20,
          amount: 110.0,
        },
        {
          label: "Parcela operacional e plataforma Volte",
          party: "Volte",
          kind: "Operacional",
          percent: 80,
          amount: 440.0,
        },
      ],
    },
  },
  {
    id: "cli-solnascente",
    companyName: "Cafeteria Sol Nascente Ltda.",
    cnpj: "29.455.710/0001-19",
    cityState: "Joinville / SC",
    status: "Pendente de pagamento",
    activePlan: "Food + Varejo",
    modules: ["ô!fluxo", "volte!sempre"],
    recurrencePct: 20,
    latestInvoice: {
      id: "linv-1198",
      code: "VP-2026-1198",
      clientId: "cli-solnascente",
      competence: "Dez/2026",
      dueDate: "2026-12-29",
      dueLabel: "Em aberto (vence hoje)",
      dueTone: "warning",
      totalAmount: 1450.0,
      payoutStatus: "Em split",
      expectedPayoutDate: "2027-01-02",
      notes:
        "Split com parcela de setup residual de expansão para segundo ponto de venda.",
      splitBreakdown: [
        {
          label: "Setup complementar — segunda estação",
          party: "Licenciado",
          kind: "Setup",
          amount: 600.0,
        },
        {
          label: "Recorrência do licenciado (20% sobre mensalidade)",
          party: "Licenciado",
          kind: "Recorrência %",
          percent: 20,
          amount: 170.0,
        },
        {
          label: "Parcela operacional e plataforma Volte",
          party: "Volte",
          kind: "Operacional",
          percent: 80,
          amount: 680.0,
        },
      ],
    },
  },
  {
    id: "cli-vilaserena",
    companyName: "Bistrô Vila Serena Ltda.",
    cnpj: "55.612.084/0001-92",
    cityState: "Porto Alegre / RS",
    status: "Cancelada",
    activePlan: "Food Service",
    modules: ["ô!fluxo"],
    recurrencePct: 18,
    latestInvoice: {
      id: "linv-1080",
      code: "VP-2026-1080",
      clientId: "cli-vilaserena",
      competence: "Out/2026",
      dueDate: "2026-10-20",
      dueLabel: "Encerrada",
      dueTone: "neutral",
      totalAmount: 650.0,
      payoutStatus: "Liquidado",
      expectedPayoutDate: "2026-10-22",
      notes: "Última fatura do ciclo encerrado antes do cancelamento.",
      splitBreakdown: [
        {
          label: "Recorrência do licenciado (18%)",
          party: "Licenciado",
          kind: "Recorrência %",
          percent: 18,
          amount: 117.0,
        },
        {
          label: "Parcela operacional e plataforma Volte",
          party: "Volte",
          kind: "Operacional",
          percent: 82,
          amount: 533.0,
        },
      ],
    },
  },
];

export const MOCK_COMMISSIONS: CommissionEntry[] = [
  {
    id: "com-01",
    date: "2026-12-28",
    period: "2026-12",
    clientId: "cli-aurora",
    clientName: "Padaria Aurora do Sul Ltda.",
    invoiceCode: "VP-2026-1201",
    type: "Setup",
    percentApplied: null,
    amount: 1200.0,
    status: "Em split",
  },
  {
    id: "com-02",
    date: "2026-12-28",
    period: "2026-12",
    clientId: "cli-aurora",
    clientName: "Padaria Aurora do Sul Ltda.",
    invoiceCode: "VP-2026-1201",
    type: "Recorrência %",
    percentApplied: 20,
    amount: 158.0,
    status: "Em split",
  },
  {
    id: "com-03",
    date: "2026-12-26",
    period: "2026-12",
    clientId: "cli-solnascente",
    clientName: "Cafeteria Sol Nascente Ltda.",
    invoiceCode: "VP-2026-1198",
    type: "Setup",
    percentApplied: null,
    amount: 600.0,
    status: "Em split",
  },
  {
    id: "com-04",
    date: "2026-12-25",
    period: "2026-12",
    clientId: "cli-mirante",
    clientName: "Cantina Mirante Paulista Ltda.",
    invoiceCode: "VP-2026-1194",
    type: "Recorrência %",
    percentApplied: 18,
    amount: 117.0,
    status: "Retido",
  },
  {
    id: "com-05",
    date: "2026-12-22",
    period: "2026-12",
    clientId: "cli-valeverde",
    clientName: "Mercado Vale Verde Comércio Ltda.",
    invoiceCode: "VP-2026-1202",
    type: "Recorrência %",
    percentApplied: 20,
    amount: 170.0,
    status: "Agendado",
  },
  {
    id: "com-06",
    date: "2026-12-20",
    period: "2026-12",
    clientId: "cli-serraclara",
    clientName: "Empório Serra Clara Ltda.",
    invoiceCode: "VP-2026-1205",
    type: "Recorrência %",
    percentApplied: 20,
    amount: 110.0,
    status: "Agendado",
  },
  {
    id: "com-07",
    date: "2026-11-18",
    period: "2026-11",
    clientId: "cli-solnascente",
    clientName: "Cafeteria Sol Nascente Ltda.",
    invoiceCode: "VP-2026-1114",
    type: "Setup",
    percentApplied: null,
    amount: 950.0,
    status: "Liquidado",
  },
  {
    id: "com-08",
    date: "2026-11-15",
    period: "2026-11",
    clientId: "cli-valeverde",
    clientName: "Mercado Vale Verde Comércio Ltda.",
    invoiceCode: "VP-2026-1109",
    type: "Recorrência %",
    percentApplied: 20,
    amount: 170.0,
    status: "Liquidado",
  },
  {
    id: "com-09",
    date: "2026-11-12",
    period: "2026-11",
    clientId: "cli-serraclara",
    clientName: "Empório Serra Clara Ltda.",
    invoiceCode: "VP-2026-1106",
    type: "Recorrência %",
    percentApplied: 20,
    amount: 110.0,
    status: "Liquidado",
  },
  {
    id: "com-10",
    date: "2026-11-09",
    period: "2026-11",
    clientId: "cli-mirante",
    clientName: "Cantina Mirante Paulista Ltda.",
    invoiceCode: "VP-2026-1102",
    type: "Recorrência %",
    percentApplied: 18,
    amount: 117.0,
    status: "Liquidado",
  },
  {
    id: "com-11",
    date: "2026-10-22",
    period: "2026-10",
    clientId: "cli-vilaserena",
    clientName: "Bistrô Vila Serena Ltda.",
    invoiceCode: "VP-2026-1080",
    type: "Recorrência %",
    percentApplied: 18,
    amount: 117.0,
    status: "Liquidado",
  },
  {
    id: "com-12",
    date: "2026-10-14",
    period: "2026-10",
    clientId: "cli-serraclara",
    clientName: "Empório Serra Clara Ltda.",
    invoiceCode: "VP-2026-1055",
    type: "Setup",
    percentApplied: null,
    amount: 850.0,
    status: "Liquidado",
  },
];

export const MOCK_MONTHLY_REPORTS: MonthlyReportRow[] = [
  {
    period: "2026-07",
    label: "Jul/2026",
    activeStores: 2,
    setupReceived: 800,
    recurrenceLiquidated: 240,
    recurrenceProjected: 240,
    invoicesSettledPct: 100,
  },
  {
    period: "2026-08",
    label: "Ago/2026",
    activeStores: 3,
    setupReceived: 1100,
    recurrenceLiquidated: 350,
    recurrenceProjected: 350,
    invoicesSettledPct: 100,
  },
  {
    period: "2026-09",
    label: "Set/2026",
    activeStores: 4,
    setupReceived: 900,
    recurrenceLiquidated: 467,
    recurrenceProjected: 467,
    invoicesSettledPct: 100,
  },
  {
    period: "2026-10",
    label: "Out/2026",
    activeStores: 4,
    setupReceived: 850,
    recurrenceLiquidated: 514,
    recurrenceProjected: 514,
    invoicesSettledPct: 100,
  },
  {
    period: "2026-11",
    label: "Nov/2026",
    activeStores: 5,
    setupReceived: 950,
    recurrenceLiquidated: 397,
    recurrenceProjected: 555,
    invoicesSettledPct: 80,
  },
  {
    period: "2026-12",
    label: "Dez/2026",
    activeStores: 5,
    setupReceived: 1800,
    recurrenceLiquidated: 280,
    recurrenceProjected: 725,
    invoicesSettledPct: 60,
  },
];
