"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Download,
  EyeOff,
  FileSpreadsheet,
  Printer,
  X,
} from "lucide-react";
import { RoleGuard } from "@/components/shell/RoleGuard";
import { StatusBadge, StatusTone } from "@/components/shell/StatusBadge";
import { useVoltePag } from "@/context/VoltePagContext";
import {
  CommissionType,
  LICENSEE_PROFILE,
  LicenseeClient,
  LicenseeStoreStatus,
  MOCK_COMMISSIONS,
  MOCK_LICENSEE_CLIENTS,
  MOCK_MONTHLY_REPORTS,
  PayoutStatus,
} from "@/data/mockData";
import {
  downloadCsv,
  formatBRL,
  formatDateBR,
  formatPercent,
  formatShortMonth,
} from "@/lib/formatters";
import styles from "./page.module.css";

type LicenseeTab = "visao-geral" | "carteira" | "extrato" | "relatorios";

function normalizeTab(value: string | null): LicenseeTab {
  if (value === "carteira" || value === "extrato" || value === "relatorios") {
    return value;
  }
  return "visao-geral";
}

function storeTone(status: LicenseeStoreStatus): StatusTone {
  if (status === "Ativa") return "positive";
  if (status === "Pendente de pagamento") return "warning";
  return "neutral";
}

function payoutTone(status: PayoutStatus): StatusTone {
  if (status === "Liquidado") return "positive";
  if (status === "Em split") return "info";
  if (status === "Retido") return "danger";
  return "warning";
}

function splitBarColor(kind: "Setup" | "Recorrência %" | "Operacional"): string {
  if (kind === "Setup") return "var(--vp-green-500)";
  if (kind === "Recorrência %") return "var(--volte-gold)";
  return "var(--volte-moss)";
}

function LicenciadoInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { showToast } = useVoltePag();

  const activeTab = normalizeTab(searchParams.get("aba"));
  const [drawerClient, setDrawerClient] = useState<LicenseeClient | null>(null);

  // Filtros Carteira & Faturas
  const [storeFilter, setStoreFilter] = useState<"Todas" | LicenseeStoreStatus>("Todas");
  const [searchTerm, setSearchTerm] = useState("");

  // Filtros Extrato de Comissões
  const [periodFilter, setPeriodFilter] = useState<"todos" | "2026-10" | "2026-11" | "2026-12">("todos");
  const [clientFilter, setClientFilter] = useState<string>("todos");
  const [typeFilter, setTypeFilter] = useState<"todos" | CommissionType>("todos");

  const setTab = (tab: LicenseeTab) => {
    router.replace(`/app/licenciado?aba=${tab}`, { scroll: false });
  };

  // KPIs Visão Geral
  const setupReceivedTotal = MOCK_COMMISSIONS.filter(
    (c) => c.type === "Setup" && (c.status === "Liquidado" || c.status === "Em split")
  ).reduce((acc, c) => acc + c.amount, 0);

  const recurrenceProjected = MOCK_COMMISSIONS.filter(
    (c) => c.type === "Recorrência %" && c.period === "2026-12"
  ).reduce((acc, c) => acc + c.amount, 0);

  const recurrenceLiquidated = MOCK_COMMISSIONS.filter(
    (c) => c.type === "Recorrência %" && c.status === "Liquidado"
  ).reduce((acc, c) => acc + c.amount, 0);

  const alertClients = MOCK_LICENSEE_CLIENTS.filter(
    (cli) =>
      cli.latestInvoice.dueTone === "danger" ||
      cli.latestInvoice.dueTone === "warning"
  );

  // Carteira filtrada
  const filteredClients = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return MOCK_LICENSEE_CLIENTS.filter((cli) => {
      if (storeFilter !== "Todas" && cli.status !== storeFilter) return false;
      if (
        query &&
        !cli.companyName.toLowerCase().includes(query) &&
        !cli.cnpj.includes(query) &&
        !cli.latestInvoice.code.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });
  }, [searchTerm, storeFilter]);

  // Extrato filtrado
  const filteredCommissions = useMemo(() => {
    return MOCK_COMMISSIONS.filter((entry) => {
      if (periodFilter !== "todos" && entry.period !== periodFilter) return false;
      if (clientFilter !== "todos" && entry.clientId !== clientFilter) return false;
      if (typeFilter !== "todos" && entry.type !== typeFilter) return false;
      return true;
    });
  }, [clientFilter, periodFilter, typeFilter]);

  const commTotalFiltered = filteredCommissions.reduce((acc, e) => acc + e.amount, 0);
  const commLiquidatedFiltered = filteredCommissions
    .filter((e) => e.status === "Liquidado")
    .reduce((acc, e) => acc + e.amount, 0);
  const commPendingFiltered = filteredCommissions
    .filter((e) => e.status !== "Liquidado")
    .reduce((acc, e) => acc + e.amount, 0);

  // Escala do gráfico mensal
  const maxBarValue = Math.max(
    ...MOCK_MONTHLY_REPORTS.map((r) => Math.max(r.setupReceived, r.recurrenceProjected))
  );

  const handleExportMonthlyCsv = () => {
    downloadCsv(
      "voltepag-relatorio-licenciado-2026.csv",
      [
        "Período",
        "Lojas Ativas",
        "Setup Recebido (R$)",
        "Recorrência Liquidada (R$)",
        "Recorrência Prevista (R$)",
        "Faturas Liquidadas (%)",
      ],
      MOCK_MONTHLY_REPORTS.map((row) => [
        row.label,
        row.activeStores,
        row.setupReceived.toFixed(2).replace(".", ","),
        row.recurrenceLiquidated.toFixed(2).replace(".", ","),
        row.recurrenceProjected.toFixed(2).replace(".", ","),
        `${row.invoicesSettledPct}%`,
      ])
    );
    showToast("Relatório mensal exportado em CSV.");
  };

  const handleExportCommissionsCsv = () => {
    downloadCsv(
      "voltepag-extrato-comissoes.csv",
      ["Data", "Período", "Cliente", "Fatura", "Tipo", "Percentual", "Valor (R$)", "Status"],
      filteredCommissions.map((c) => [
        formatDateBR(c.date),
        formatShortMonth(c.period),
        c.clientName,
        c.invoiceCode,
        c.type,
        c.percentApplied !== null ? `${c.percentApplied}%` : "-",
        c.amount.toFixed(2).replace(".", ","),
        c.status,
      ])
    );
    showToast("Extrato de comissões exportado em CSV.");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className={styles.page}>
      <div className={`print-only ${styles.printHeader}`}>
        <strong style={{ fontSize: "1.4rem", color: "#00B95C" }}>VoltePag!</strong>
        <div style={{ fontSize: "0.95rem", fontWeight: 700, marginTop: 4 }}>
          Relatório de Carteira do Licenciado — {LICENSEE_PROFILE.portfolioName}
        </div>
        <div style={{ fontSize: "0.8rem", color: "#5E6B64", marginTop: 2 }}>
          Licenciado: {LICENSEE_PROFILE.name} ({LICENSEE_PROFILE.email}) · Dados fictícios de
          demonstração
        </div>
      </div>

      <div className={`${styles.header} no-print`}>
        <div>
          <h1 className={styles.title}>Área do Licenciado</h1>
          <p className={styles.subtitle}>
            {LICENSEE_PROFILE.portfolioName} · {MOCK_LICENSEE_CLIENTS.length} empresas
            fictícias vinculadas
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className="vp-btn vp-btn-secondary vp-btn-sm"
            onClick={
              activeTab === "extrato"
                ? handleExportCommissionsCsv
                : handleExportMonthlyCsv
            }
            id="btn-export-csv-header"
          >
            <Download size={15} />
            <span>Exportar CSV</span>
          </button>
          <button
            type="button"
            className="vp-btn vp-btn-secondary vp-btn-sm"
            onClick={handlePrint}
            id="btn-print-header"
          >
            <Printer size={15} />
            <span>Imprimir / PDF</span>
          </button>
        </div>
      </div>

      <div className={styles.privacyBanner}>
        <EyeOff size={17} style={{ flexShrink: 0 }} />
        <span>
          <strong>Privacidade garantida:</strong> esta visão exibe apenas status da loja,
          módulos ativos, vencimento de faturas e composição do seu split. Caixa interno e
          faturamento bruto privado das lojas não ficam disponíveis.
        </span>
      </div>

      <div className={`${styles.tabsBar} no-print`} role="tablist" aria-label="Abas do licenciado">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "visao-geral"}
          className={`${styles.tabBtn}${activeTab === "visao-geral" ? ` ${styles.tabBtnActive}` : ""}`}
          onClick={() => setTab("visao-geral")}
        >
          Visão Geral
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "carteira"}
          className={`${styles.tabBtn}${activeTab === "carteira" ? ` ${styles.tabBtnActive}` : ""}`}
          onClick={() => setTab("carteira")}
        >
          Carteira &amp; Faturas
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "extrato"}
          className={`${styles.tabBtn}${activeTab === "extrato" ? ` ${styles.tabBtnActive}` : ""}`}
          onClick={() => setTab("extrato")}
        >
          Extrato de Comissões
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "relatorios"}
          className={`${styles.tabBtn}${activeTab === "relatorios" ? ` ${styles.tabBtnActive}` : ""}`}
          onClick={() => setTab("relatorios")}
        >
          Relatórios
        </button>
      </div>

      {activeTab === "visao-geral" ? (
        <>
          <div className={styles.kpiGrid}>
            <div className={`vp-card ${styles.kpiCard}`}>
              <span className={styles.kpiLabel}>Setup / implantação</span>
              <span className={`${styles.kpiValue} tabular-nums`}>
                {formatBRL(setupReceivedTotal)}
              </span>
              <span className={styles.kpiFoot}>Liquidado + em split no trimestre</span>
            </div>
            <div className={`vp-card ${styles.kpiCard}`}>
              <span className={styles.kpiLabel}>Recorrência (%) prevista</span>
              <span className={`${styles.kpiValue} tabular-nums`}>
                {formatBRL(recurrenceProjected)}
              </span>
              <span className={styles.kpiFoot}>Ciclo Dez/2026</span>
            </div>
            <div className={`vp-card ${styles.kpiCard}`}>
              <span className={styles.kpiLabel}>Recorrência (%) liquidada</span>
              <span className={`${styles.kpiValue} tabular-nums`}>
                {formatBRL(recurrenceLiquidated)}
              </span>
              <span className={styles.kpiFoot}>Acumulado Out–Dez/2026</span>
            </div>
            <div className={`vp-card ${styles.kpiCard}`}>
              <span className={styles.kpiLabel}>Alertas de faturas</span>
              <span className={`${styles.kpiValue} tabular-nums`}>
                {alertClients.length}
              </span>
              <span className={styles.kpiFoot}>Vencimentos próximos ou atrasos</span>
            </div>
          </div>

          <div className={styles.overviewSplit}>
            <section className={`vp-card ${styles.panelCard}`}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <h2 className={styles.panelTitle}>Alertas de faturas da carteira</h2>
                <button
                  type="button"
                  className="vp-btn vp-btn-ghost vp-btn-sm"
                  onClick={() => setTab("carteira")}
                >
                  Ver carteira completa
                </button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {alertClients.map((cli) => (
                  <button
                    key={cli.id}
                    type="button"
                    className={styles.alertRow}
                    onClick={() => setDrawerClient(cli)}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--vp-ink-900)" }}>
                        {cli.companyName}
                      </div>
                      <div className="tabular-nums" style={{ fontSize: "0.77rem", color: "var(--vp-ink-500)" }}>
                        {cli.latestInvoice.code} · {cli.latestInvoice.dueLabel}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                      <StatusBadge tone={cli.latestInvoice.dueTone}>
                        {cli.latestInvoice.payoutStatus}
                      </StatusBadge>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            <section className={`vp-card ${styles.panelCard}`}>
              <h2 className={styles.panelTitle}>Resumo do ciclo atual (Dez/2026)</h2>
              <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--vp-ink-500)" }}>
                Acompanhamento de adimplência das faturas emitidas na sua carteira
                regional.
              </p>
              <div className={styles.cycleBarTrack} aria-hidden="true">
                <div style={{ width: "60%", backgroundColor: "var(--vp-green-500)" }} />
                <div style={{ width: "25%", backgroundColor: "var(--volte-gold)" }} />
                <div style={{ width: "15%", backgroundColor: "var(--vp-danger-dot)" }} />
              </div>
              <div className={styles.legendRow}>
                <span className={styles.legendItem}>
                  <span className={styles.legendDot} style={{ backgroundColor: "var(--vp-green-500)" }} />
                  Adimplentes (60%)
                </span>
                <span className={styles.legendItem}>
                  <span className={styles.legendDot} style={{ backgroundColor: "var(--volte-gold)" }} />
                  Em split (25%)
                </span>
                <span className={styles.legendItem}>
                  <span className={styles.legendDot} style={{ backgroundColor: "var(--vp-danger-dot)" }} />
                  Retida (15%)
                </span>
              </div>
              <div
                style={{
                  marginTop: "auto",
                  padding: 12,
                  borderRadius: 12,
                  backgroundColor: "var(--vp-surface-subtle)",
                  fontSize: "0.82rem",
                  color: "var(--vp-ink-700)",
                  display: "flex",
                  gap: 8,
                }}
              >
                <AlertCircle size={16} color="var(--vp-warning-ink)" style={{ flexShrink: 0, marginTop: 1 }} />
                <span>
                  Clique em qualquer alerta ao lado para abrir o detalhe da fatura com a
                  composição completa do split.
                </span>
              </div>
            </section>
          </div>
        </>
      ) : null}

      {activeTab === "carteira" ? (
        <>
          <div className={`vp-card ${styles.panelCard} no-print`}>
            <div className={styles.filtersRow}>
              <div className={styles.filterField}>
                <label htmlFor="wallet-search" className="vp-label">
                  Buscar loja, CNPJ ou fatura
                </label>
                <input
                  id="wallet-search"
                  type="text"
                  className="vp-input"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Ex.: Aurora ou VP-2026-1201"
                />
              </div>
              <div className={styles.filterField} style={{ maxWidth: 260 }}>
                <label htmlFor="wallet-status" className="vp-label">
                  Status da loja
                </label>
                <select
                  id="wallet-status"
                  className="vp-select"
                  value={storeFilter}
                  onChange={(event) =>
                    setStoreFilter(event.target.value as "Todas" | LicenseeStoreStatus)
                  }
                >
                  <option value="Todas">Todas as lojas</option>
                  <option value="Ativa">Ativa</option>
                  <option value="Pendente de pagamento">Pendente de pagamento</option>
                  <option value="Cancelada">Cancelada</option>
                </select>
              </div>
            </div>
          </div>

          <div className={`vp-card ${styles.tableWrap}`}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Cliente (carteira)</th>
                  <th>Status da loja</th>
                  <th>Plano / módulos</th>
                  <th>Vencimento da fatura</th>
                  <th>Repasse</th>
                  <th>Detalhe</th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.map((cli) => (
                  <tr key={cli.id}>
                    <td>
                      <div style={{ fontWeight: 700, color: "var(--vp-ink-900)" }}>
                        {cli.companyName}
                      </div>
                      <div className="tabular-nums" style={{ fontSize: "0.76rem", color: "var(--vp-ink-500)" }}>
                        {cli.cnpj} · {cli.cityState}
                      </div>
                    </td>
                    <td>
                      <StatusBadge tone={storeTone(cli.status)}>{cli.status}</StatusBadge>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: "0.84rem" }}>{cli.activePlan}</div>
                      <div className={styles.moduleTags}>
                        {cli.modules.map((mod) => (
                          <span key={mod} className={styles.moduleChip}>
                            {mod}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <StatusBadge tone={cli.latestInvoice.dueTone}>
                        {cli.latestInvoice.dueLabel}
                      </StatusBadge>
                      <div className="mono" style={{ fontSize: "0.73rem", color: "var(--vp-ink-500)", marginTop: 4 }}>
                        {cli.latestInvoice.code} · {formatDateBR(cli.latestInvoice.dueDate)}
                      </div>
                    </td>
                    <td>
                      <StatusBadge tone={payoutTone(cli.latestInvoice.payoutStatus)}>
                        {cli.latestInvoice.payoutStatus}
                      </StatusBadge>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="vp-btn vp-btn-secondary vp-btn-sm"
                        onClick={() => setDrawerClient(cli)}
                        id={`btn-split-${cli.id}`}
                      >
                        Ver split
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={styles.mobileCards}>
            {filteredClients.map((cli) => (
              <article key={cli.id} className={`vp-card ${styles.mobileCard}`}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "0.94rem" }}>{cli.companyName}</div>
                    <div className="tabular-nums" style={{ fontSize: "0.76rem", color: "var(--vp-ink-500)" }}>
                      {cli.cnpj}
                    </div>
                  </div>
                  <StatusBadge tone={storeTone(cli.status)}>{cli.status}</StatusBadge>
                </div>
                <div style={{ fontSize: "0.84rem", fontWeight: 600 }}>{cli.activePlan}</div>
                <div className={styles.moduleTags}>
                  {cli.modules.map((mod) => (
                    <span key={mod} className={styles.moduleChip}>
                      {mod}
                    </span>
                  ))}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", justifyContent: "space-between" }}>
                  <StatusBadge tone={cli.latestInvoice.dueTone}>
                    {cli.latestInvoice.dueLabel}
                  </StatusBadge>
                  <button
                    type="button"
                    className="vp-btn vp-btn-secondary vp-btn-sm"
                    onClick={() => setDrawerClient(cli)}
                  >
                    Ver split
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      ) : null}

      {activeTab === "extrato" ? (
        <>
          <div className={`vp-card ${styles.panelCard} no-print`}>
            <div className={styles.filtersRow}>
              <div className={styles.filterField}>
                <label htmlFor="ext-period" className="vp-label">
                  Período
                </label>
                <select
                  id="ext-period"
                  className="vp-select"
                  value={periodFilter}
                  onChange={(event) =>
                    setPeriodFilter(
                      event.target.value as "todos" | "2026-10" | "2026-11" | "2026-12"
                    )
                  }
                >
                  <option value="todos">Todos os períodos</option>
                  <option value="2026-12">Dez/2026</option>
                  <option value="2026-11">Nov/2026</option>
                  <option value="2026-10">Out/2026</option>
                </select>
              </div>
              <div className={styles.filterField}>
                <label htmlFor="ext-client" className="vp-label">
                  Cliente
                </label>
                <select
                  id="ext-client"
                  className="vp-select"
                  value={clientFilter}
                  onChange={(event) => setClientFilter(event.target.value)}
                >
                  <option value="todos">Todos os clientes</option>
                  {MOCK_LICENSEE_CLIENTS.map((cli) => (
                    <option key={cli.id} value={cli.id}>
                      {cli.companyName}
                    </option>
                  ))}
                </select>
              </div>
              <div className={styles.filterField}>
                <label htmlFor="ext-type" className="vp-label">
                  Tipo de comissão
                </label>
                <select
                  id="ext-type"
                  className="vp-select"
                  value={typeFilter}
                  onChange={(event) =>
                    setTypeFilter(event.target.value as "todos" | CommissionType)
                  }
                >
                  <option value="todos">Todos (Setup e Recorrência %)</option>
                  <option value="Setup">Setup</option>
                  <option value="Recorrência %">Recorrência %</option>
                </select>
              </div>
            </div>
          </div>

          <div className={styles.totalsStrip}>
            <div className={`vp-card ${styles.kpiCard}`}>
              <span className={styles.kpiLabel}>Total filtrado</span>
              <span className={`${styles.kpiValue} tabular-nums`}>
                {formatBRL(commTotalFiltered)}
              </span>
            </div>
            <div className={`vp-card ${styles.kpiCard}`}>
              <span className={styles.kpiLabel}>Liquidado</span>
              <span className={`${styles.kpiValue} tabular-nums`} style={{ color: "var(--vp-green-700)" }}>
                {formatBRL(commLiquidatedFiltered)}
              </span>
            </div>
            <div className={`vp-card ${styles.kpiCard}`}>
              <span className={styles.kpiLabel}>Agendado / em split / retido</span>
              <span className={`${styles.kpiValue} tabular-nums`}>
                {formatBRL(commPendingFiltered)}
              </span>
            </div>
          </div>

          <div className={`vp-card ${styles.tableWrap}`}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Cliente</th>
                  <th>Fatura</th>
                  <th>Tipo</th>
                  <th>% Aplicado</th>
                  <th>Valor</th>
                  <th>Estado do repasse</th>
                </tr>
              </thead>
              <tbody>
                {filteredCommissions.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: "center", color: "var(--vp-ink-500)", padding: 24 }}>
                      Nenhum lançamento encontrado para os filtros selecionados.
                    </td>
                  </tr>
                ) : (
                  filteredCommissions.map((entry) => (
                    <tr key={entry.id}>
                      <td className="tabular-nums">{formatDateBR(entry.date)}</td>
                      <td style={{ fontWeight: 600 }}>{entry.clientName}</td>
                      <td className="mono" style={{ fontSize: "0.8rem" }}>
                        {entry.invoiceCode}
                      </td>
                      <td>
                        <StatusBadge tone={entry.type === "Setup" ? "positive" : "info"} hideDot>
                          {entry.type}
                        </StatusBadge>
                      </td>
                      <td className="tabular-nums">
                        {entry.percentApplied !== null
                          ? formatPercent(entry.percentApplied)
                          : "—"}
                      </td>
                      <td className="tabular-nums" style={{ fontWeight: 700 }}>
                        {formatBRL(entry.amount)}
                      </td>
                      <td>
                        <StatusBadge tone={payoutTone(entry.status)}>
                          {entry.status}
                        </StatusBadge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className={styles.mobileCards}>
            {filteredCommissions.map((entry) => (
              <article key={entry.id} className={`vp-card ${styles.mobileCard}`}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{entry.clientName}</div>
                    <div className="tabular-nums" style={{ fontSize: "0.75rem", color: "var(--vp-ink-500)" }}>
                      {formatDateBR(entry.date)} · {entry.invoiceCode}
                    </div>
                  </div>
                  <StatusBadge tone={payoutTone(entry.status)}>{entry.status}</StatusBadge>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <StatusBadge tone={entry.type === "Setup" ? "positive" : "info"} hideDot>
                    {entry.type}
                  </StatusBadge>
                  <span className="tabular-nums" style={{ fontWeight: 800, fontSize: "1.02rem" }}>
                    {formatBRL(entry.amount)}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </>
      ) : null}

      {activeTab === "relatorios" ? (
        <>
          <section className={`vp-card ${styles.panelCard}`}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
              <div>
                <h2 className={styles.panelTitle}>Evolução mês a mês (Jul–Dez/2026)</h2>
                <p style={{ margin: "2px 0 0", fontSize: "0.83rem", color: "var(--vp-ink-500)" }}>
                  Comparativo entre Setup / implantação recebido e Recorrência (%) prevista.
                </p>
              </div>
              <div className="no-print" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="vp-btn vp-btn-primary vp-btn-sm"
                  onClick={handleExportMonthlyCsv}
                  id="btn-relatorio-csv"
                >
                  <FileSpreadsheet size={15} />
                  <span>Exportar CSV</span>
                </button>
                <button
                  type="button"
                  className="vp-btn vp-btn-secondary vp-btn-sm"
                  onClick={handlePrint}
                  id="btn-relatorio-print"
                >
                  <Printer size={15} />
                  <span>Imprimir / PDF</span>
                </button>
              </div>
            </div>

            <div className={styles.legendRow}>
              <span className={styles.legendItem}>
                <span className={styles.legendDot} style={{ backgroundColor: "var(--vp-green-500)" }} />
                Setup recebido
              </span>
              <span className={styles.legendItem}>
                <span className={styles.legendDot} style={{ backgroundColor: "var(--volte-gold)" }} />
                Recorrência (%) prevista
              </span>
            </div>

            <div className={styles.chartGrid} aria-label="Gráfico comparativo mensal">
              {MOCK_MONTHLY_REPORTS.map((row) => {
                const setupHeight = Math.max(
                  10,
                  Math.round((row.setupReceived / maxBarValue) * 148)
                );
                const recHeight = Math.max(
                  10,
                  Math.round((row.recurrenceProjected / maxBarValue) * 148)
                );
                return (
                  <div key={row.period} className={styles.chartCol}>
                    <div className={styles.barsPair}>
                      <div
                        className={styles.barSetup}
                        style={{ height: `${setupHeight}px` }}
                        title={`Setup ${row.label}: ${formatBRL(row.setupReceived)}`}
                      />
                      <div
                        className={styles.barRec}
                        style={{ height: `${recHeight}px` }}
                        title={`Recorrência ${row.label}: ${formatBRL(row.recurrenceProjected)}`}
                      />
                    </div>
                    <span className={`${styles.chartLabel} tabular-nums`}>
                      {formatShortMonth(row.period)}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <div className={`vp-card ${styles.tableWrap}`}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Competência</th>
                  <th>Lojas ativas</th>
                  <th>Setup recebido</th>
                  <th>Recorrência liquidada</th>
                  <th>Recorrência prevista</th>
                  <th>Adimplência</th>
                </tr>
              </thead>
              <tbody>
                {MOCK_MONTHLY_REPORTS.map((row) => (
                  <tr key={row.period}>
                    <td style={{ fontWeight: 700 }}>{row.label}</td>
                    <td className="tabular-nums">{row.activeStores}</td>
                    <td className="tabular-nums">{formatBRL(row.setupReceived)}</td>
                    <td className="tabular-nums">{formatBRL(row.recurrenceLiquidated)}</td>
                    <td className="tabular-nums" style={{ fontWeight: 700 }}>
                      {formatBRL(row.recurrenceProjected)}
                    </td>
                    <td className="tabular-nums">
                      <StatusBadge
                        tone={
                          row.invoicesSettledPct >= 90
                            ? "positive"
                            : row.invoicesSettledPct >= 75
                              ? "warning"
                              : "danger"
                        }
                      >
                        {formatPercent(row.invoicesSettledPct)}
                      </StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={styles.mobileCards}>
            {MOCK_MONTHLY_REPORTS.map((row) => (
              <article key={row.period} className={`vp-card ${styles.mobileCard}`}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong>{row.label}</strong>
                  <StatusBadge
                    tone={row.invoicesSettledPct >= 90 ? "positive" : "warning"}
                  >
                    {formatPercent(row.invoicesSettledPct)}
                  </StatusBadge>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.83rem" }}>
                  <span style={{ color: "var(--vp-ink-500)" }}>Setup recebido</span>
                  <strong className="tabular-nums">{formatBRL(row.setupReceived)}</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.83rem" }}>
                  <span style={{ color: "var(--vp-ink-500)" }}>Recorrência prevista</span>
                  <strong className="tabular-nums">{formatBRL(row.recurrenceProjected)}</strong>
                </div>
              </article>
            ))}
          </div>
        </>
      ) : null}

      {drawerClient ? (
        <div
          className="vp-drawer-backdrop no-print"
          role="dialog"
          aria-modal="true"
          aria-labelledby="split-drawer-title"
          onClick={() => setDrawerClient(null)}
        >
          <div
            className="vp-drawer-panel"
            onClick={(event) => event.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
              <div>
                <h2
                  id="split-drawer-title"
                  style={{ margin: 0, fontSize: "1.18rem", fontWeight: 800, letterSpacing: "-0.02em" }}
                >
                  Detalhe da Fatura &amp; Split
                </h2>
                <p style={{ margin: "3px 0 0", fontSize: "0.84rem", color: "var(--vp-ink-500)" }}>
                  {drawerClient.companyName}
                </p>
              </div>
              <button
                type="button"
                className="vp-btn vp-btn-ghost vp-btn-sm"
                style={{ width: 34, padding: 0 }}
                onClick={() => setDrawerClient(null)}
                aria-label="Fechar detalhe da fatura"
              >
                <X size={18} />
              </button>
            </div>

            <div
              style={{
                padding: 16,
                borderRadius: 14,
                backgroundColor: "var(--vp-surface-subtle)",
                border: "1px solid var(--vp-border)",
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="mono" style={{ fontWeight: 700, fontSize: "0.9rem" }}>
                  {drawerClient.latestInvoice.code}
                </span>
                <StatusBadge tone={payoutTone(drawerClient.latestInvoice.payoutStatus)}>
                  {drawerClient.latestInvoice.payoutStatus}
                </StatusBadge>
              </div>
              <div style={{ fontSize: "1.55rem", fontWeight: 800, letterSpacing: "-0.03em" }} className="tabular-nums">
                {formatBRL(drawerClient.latestInvoice.totalAmount)}
              </div>
              <div className="tabular-nums" style={{ fontSize: "0.8rem", color: "var(--vp-ink-500)" }}>
                Competência {drawerClient.latestInvoice.competence} · Vencimento{" "}
                {formatDateBR(drawerClient.latestInvoice.dueDate)} ·{" "}
                {drawerClient.latestInvoice.dueLabel}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <strong style={{ fontSize: "0.9rem" }}>Composição visual do split</strong>
              <div className={styles.splitBar} aria-label="Barra proporcional de split">
                {drawerClient.latestInvoice.splitBreakdown.map((part) => {
                  const pct = Math.max(
                    4,
                    (part.amount / drawerClient.latestInvoice.totalAmount) * 100
                  );
                  return (
                    <span
                      key={part.label}
                      style={{
                        width: `${pct}%`,
                        backgroundColor: splitBarColor(part.kind),
                      }}
                      title={`${part.label}: ${formatBRL(part.amount)}`}
                    />
                  );
                })}
              </div>
              <div className={styles.legendRow}>
                <span className={styles.legendItem}>
                  <span className={styles.legendDot} style={{ backgroundColor: "var(--vp-green-500)" }} />
                  Setup / implantação
                </span>
                <span className={styles.legendItem}>
                  <span className={styles.legendDot} style={{ backgroundColor: "var(--volte-gold)" }} />
                  Recorrência (%) licenciado
                </span>
                <span className={styles.legendItem}>
                  <span className={styles.legendDot} style={{ backgroundColor: "var(--volte-moss)" }} />
                  Parcela operacional / Volte
                </span>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {drawerClient.latestInvoice.splitBreakdown.map((part) => (
                <div key={part.label} className={styles.splitLine}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: "0.86rem", color: "var(--vp-ink-900)" }}>
                      {part.label}
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "var(--vp-ink-500)" }}>
                      Destinatário: {part.party}
                      {part.percent ? ` · ${formatPercent(part.percent)}` : ""}
                    </div>
                  </div>
                  <strong className="tabular-nums" style={{ fontSize: "0.95rem", whiteSpace: "nowrap" }}>
                    {formatBRL(part.amount)}
                  </strong>
                </div>
              ))}
            </div>

            <div
              style={{
                padding: 12,
                borderRadius: 12,
                backgroundColor: "var(--vp-surface-sand)",
                border: "1px solid var(--vp-border)",
                fontSize: "0.81rem",
                color: "var(--vp-ink-700)",
                lineHeight: 1.45,
              }}
            >
              <strong>Previsão de repasse:</strong>{" "}
              <span className="tabular-nums">
                {drawerClient.latestInvoice.expectedPayoutDate.includes("-")
                  ? formatDateBR(drawerClient.latestInvoice.expectedPayoutDate)
                  : drawerClient.latestInvoice.expectedPayoutDate}
              </span>
              <br />
              {drawerClient.latestInvoice.notes}
            </div>

            <div style={{ marginTop: "auto", display: "flex", justifyContent: "flex-end" }}>
              <button
                type="button"
                className="vp-btn vp-btn-primary"
                onClick={() => setDrawerClient(null)}
              >
                Fechar detalhe
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function LicenciadoPage() {
  return (
    <RoleGuard
      allowedRoles={["licensee", "owner"]}
      allowLicenseeContext
      title="Área restrita ao Licenciado"
      description="Gerentes de unidade não têm acesso à carteira comercial nem aos extratos de comissão."
    >
      <Suspense fallback={<div style={{ padding: 20 }}>Carregando carteira...</div>}>
        <LicenciadoInner />
      </Suspense>
    </RoleGuard>
  );
}
