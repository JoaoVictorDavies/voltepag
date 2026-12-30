"use client";

import React, { useState } from "react";
import { FileText, X } from "lucide-react";
import { RoleGuard } from "@/components/shell/RoleGuard";
import { StatusBadge, StatusTone } from "@/components/shell/StatusBadge";
import { useVoltePag } from "@/context/VoltePagContext";
import {
  MOCK_OWNER_INVOICES,
  MOCK_SUBSCRIPTIONS,
  MOCK_UNITS,
  OwnerInvoice,
  SubscriptionStatus,
} from "@/data/mockData";
import { formatBRL, formatDateBR } from "@/lib/formatters";
import styles from "./page.module.css";

function subTone(status: SubscriptionStatus): StatusTone {
  if (status === "Ativa") return "positive";
  if (status === "Em revisão") return "info";
  return "warning";
}

function invTone(status: OwnerInvoice["status"]): StatusTone {
  if (status === "Paga") return "positive";
  if (status === "Em revisão") return "info";
  return "warning";
}

function AssinaturasContent() {
  const { activeUnit } = useVoltePag();
  const [selectedInvoice, setSelectedInvoice] = useState<OwnerInvoice | null>(null);

  const visibleSubs = activeUnit
    ? MOCK_SUBSCRIPTIONS.filter((s) => s.unitId === activeUnit.id)
    : MOCK_SUBSCRIPTIONS;

  const visibleInvoices = activeUnit
    ? MOCK_OWNER_INVOICES.filter((i) => i.unitId === activeUnit.id)
    : MOCK_OWNER_INVOICES;

  const getUnit = (unitId: string) =>
    MOCK_UNITS.find((u) => u.id === unitId) ?? MOCK_UNITS[0];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Assinaturas por CNPJ</h1>
          <p className={styles.subtitle}>
            Status dos módulos contratados e histórico de faturas da{" "}
            {activeUnit ? activeUnit.shortName : "rede completa"}. Dados visíveis apenas
            para o titular autenticado.
          </p>
        </div>
      </div>

      <div className={styles.subsGrid}>
        {visibleSubs.map((sub) => {
          const unit = getUnit(sub.unitId);
          return (
            <article key={sub.unitId} className={`vp-card ${styles.subCard}`}>
              <div className={styles.subTop}>
                <div>
                  <h2 className={styles.unitName}>{unit.shortName}</h2>
                  <div className={`${styles.unitCnpj} tabular-nums`}>{unit.cnpj}</div>
                </div>
                <StatusBadge tone={subTone(sub.status)}>{sub.status}</StatusBadge>
              </div>

              <div className={styles.planLine}>{sub.planName}</div>

              <div className={styles.modulesRow}>
                {sub.modules.map((mod) => (
                  <span key={mod} className={styles.chip}>
                    {mod}
                  </span>
                ))}
              </div>

              <div className={styles.metaRows}>
                <div className={styles.metaRow}>
                  <span className={styles.metaKey}>Mensalidade contratada</span>
                  <span className={`${styles.metaVal} tabular-nums`}>
                    {formatBRL(sub.monthlyAmount)}
                  </span>
                </div>
                <div className={styles.metaRow}>
                  <span className={styles.metaKey}>Próxima renovação</span>
                  <span className={`${styles.metaVal} tabular-nums`}>
                    {formatDateBR(sub.renewalDate)}
                  </span>
                </div>
                <div className={styles.metaRow}>
                  <span className={styles.metaKey}>Forma</span>
                  <span className={styles.metaVal} style={{ fontWeight: 600, fontSize: "0.78rem" }}>
                    {sub.paymentMethod}
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <h2 className={styles.sectionTitle}>Faturas da rede</h2>

        <div className={`vp-card ${styles.tableWrap}`}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Fatura</th>
                <th>Unidade / CNPJ</th>
                <th>Competência</th>
                <th>Vencimento</th>
                <th>Valor</th>
                <th>Status</th>
                <th>Ação</th>
              </tr>
            </thead>
            <tbody>
              {visibleInvoices.map((inv) => {
                const unit = getUnit(inv.unitId);
                return (
                  <tr key={inv.id}>
                    <td className="mono" style={{ fontWeight: 600, fontSize: "0.82rem" }}>
                      {inv.code}
                    </td>
                    <td>
                      <div style={{ fontWeight: 700 }}>{unit.shortName}</div>
                      <div className={`${styles.unitCnpj} tabular-nums`}>{unit.cnpj}</div>
                    </td>
                    <td className="tabular-nums">{inv.competence}</td>
                    <td className="tabular-nums">{formatDateBR(inv.dueDate)}</td>
                    <td className="tabular-nums" style={{ fontWeight: 700 }}>
                      {formatBRL(inv.amount)}
                    </td>
                    <td>
                      <StatusBadge tone={invTone(inv.status)}>{inv.status}</StatusBadge>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="vp-btn vp-btn-secondary vp-btn-sm"
                        onClick={() => setSelectedInvoice(inv)}
                      >
                        <FileText size={14} />
                        <span>Detalhe</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className={styles.mobileInvoices}>
          {visibleInvoices.map((inv) => {
            const unit = getUnit(inv.unitId);
            return (
              <article key={inv.id} className={`vp-card ${styles.mobileInvoiceCard}`}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <div>
                    <div className="mono" style={{ fontWeight: 700, fontSize: "0.85rem" }}>
                      {inv.code}
                    </div>
                    <div className={styles.unitCnpj}>
                      {unit.shortName} · {inv.competence}
                    </div>
                  </div>
                  <StatusBadge tone={invTone(inv.status)}>{inv.status}</StatusBadge>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className="tabular-nums" style={{ fontWeight: 800, fontSize: "1.05rem" }}>
                    {formatBRL(inv.amount)}
                  </span>
                  <button
                    type="button"
                    className="vp-btn vp-btn-secondary vp-btn-sm"
                    onClick={() => setSelectedInvoice(inv)}
                  >
                    Ver fatura
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {selectedInvoice ? (
        <div
          className="vp-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="owner-inv-title"
          onClick={() => setSelectedInvoice(null)}
        >
          <div
            className="vp-modal-dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 16 }}>
              <div>
                <h2
                  id="owner-inv-title"
                  className="mono"
                  style={{ margin: 0, fontSize: "1.15rem", fontWeight: 700 }}
                >
                  {selectedInvoice.code}
                </h2>
                <p style={{ margin: "3px 0 0", fontSize: "0.84rem", color: "var(--vp-ink-500)" }}>
                  {getUnit(selectedInvoice.unitId).legalName}
                </p>
              </div>
              <button
                type="button"
                className="vp-btn vp-btn-ghost vp-btn-sm"
                style={{ width: 34, padding: 0 }}
                onClick={() => setSelectedInvoice(null)}
                aria-label="Fechar detalhe"
              >
                <X size={18} />
              </button>
            </div>

            <div className={styles.metaRows} style={{ paddingTop: 0, borderTop: 0, marginBottom: 16 }}>
              <div className={styles.metaRow}>
                <span className={styles.metaKey}>Competência</span>
                <span className={`${styles.metaVal} tabular-nums`}>
                  {selectedInvoice.competence}
                </span>
              </div>
              <div className={styles.metaRow}>
                <span className={styles.metaKey}>Vencimento</span>
                <span className={`${styles.metaVal} tabular-nums`}>
                  {formatDateBR(selectedInvoice.dueDate)}
                </span>
              </div>
              <div className={styles.metaRow}>
                <span className={styles.metaKey}>Status</span>
                <StatusBadge tone={invTone(selectedInvoice.status)}>
                  {selectedInvoice.status}
                </StatusBadge>
              </div>
            </div>

            <div
              style={{
                padding: 14,
                borderRadius: 12,
                backgroundColor: "var(--vp-surface-subtle)",
                border: "1px solid var(--vp-border)",
                display: "flex",
                flexDirection: "column",
                gap: 10,
                marginBottom: 14,
              }}
            >
              {selectedInvoice.items.map((item) => (
                <div
                  key={item.label}
                  style={{ display: "flex", justifyContent: "space-between", gap: 12, fontSize: "0.85rem" }}
                >
                  <span>{item.label}</span>
                  <span className="tabular-nums" style={{ fontWeight: 700, whiteSpace: "nowrap" }}>
                    {formatBRL(item.amount)}
                  </span>
                </div>
              ))}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  paddingTop: 10,
                  borderTop: "1px solid var(--vp-border)",
                  fontSize: "0.96rem",
                  fontWeight: 800,
                }}
              >
                <span>Total da fatura</span>
                <span className="tabular-nums">{formatBRL(selectedInvoice.amount)}</span>
              </div>
            </div>

            <p style={{ margin: "0 0 18px", fontSize: "0.83rem", color: "var(--vp-ink-500)" }}>
              {selectedInvoice.notes}
            </p>

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                type="button"
                className="vp-btn vp-btn-primary"
                onClick={() => setSelectedInvoice(null)}
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function AssinaturasPage() {
  return (
    <RoleGuard
      allowedRoles={["owner"]}
      title="Assinaturas exclusivas do Dono"
      description="Gerentes e licenciados não visualizam condições comerciais nem faturas administrativas da rede."
    >
      <AssinaturasContent />
    </RoleGuard>
  );
}
