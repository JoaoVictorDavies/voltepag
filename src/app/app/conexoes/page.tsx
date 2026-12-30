"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Layers,
  Loader2,
  MailCheck,
  RotateCcw,
  ShieldCheck,
  Store,
  X,
} from "lucide-react";
import { RoleGuard } from "@/components/shell/RoleGuard";
import { StatusBadge, StatusTone } from "@/components/shell/StatusBadge";
import { useVoltePag } from "@/context/VoltePagContext";
import { AppConnection, EcosystemAppId } from "@/data/mockData";
import styles from "./page.module.css";

function badgeForConnection(status: AppConnection["status"]): {
  tone: StatusTone;
  label: string;
} {
  if (status === "connected") {
    return { tone: "positive", label: "Conectado" };
  }
  if (status === "verifying") {
    return { tone: "info", label: "Verificando e-mail do dono" };
  }
  if (status === "email_mismatch") {
    return { tone: "danger", label: "Divergência de e-mail" };
  }
  return { tone: "neutral", label: "Disponível para conectar" };
}

function ConexoesContent() {
  const {
    session,
    availableUnits,
    connections,
    startConnectionVerification,
    resetConnection,
  } = useVoltePag();

  const [modalAppId, setModalAppId] = useState<EcosystemAppId | null>(null);
  const [mismatchEmail, setMismatchEmail] = useState("financeiro.terceiro@gmail.com");

  const activeConnection = modalAppId
    ? connections.find((c) => c.id === modalAppId) ?? null
    : null;

  const hasConnectedApp = connections.some((c) => c.status === "connected");

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Conexões do ecossistema</h1>
          <p className={styles.subtitle}>
            Vincule suas contas do <strong>ô!fluxo</strong> e do{" "}
            <strong>volte!sempre</strong> validando a titularidade pelo Gmail do dono.
          </p>
        </div>
      </div>

      <div className={styles.ownerBar}>
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <MailCheck size={18} color="var(--vp-green-700)" />
          <span>
            Gmail autenticado no VoltePag!: <strong>{session.email}</strong>
          </span>
        </div>
        <span className="tabular-nums" style={{ fontWeight: 700, color: "var(--vp-ink-700)" }}>
          {availableUnits.length} CNPJ(s) liberado(s)
        </span>
      </div>

      <div className={styles.cardsGrid}>
        {connections.map((conn) => {
          const badge = badgeForConnection(conn.status);
          return (
            <article key={conn.id} className={`vp-card ${styles.connCard}`}>
              <div className={styles.connTop}>
                <div className={styles.connBrandRow}>
                  <span className={styles.connIcon}>
                    {conn.id === "ofluxo" ? <Layers size={22} /> : <Store size={22} />}
                  </span>
                  <div>
                    <h2 className={styles.connName}>{conn.name}</h2>
                    <p className={styles.connTagline}>{conn.tagline}</p>
                  </div>
                </div>
                <StatusBadge tone={badge.tone}>{badge.label}</StatusBadge>
              </div>

              <p className={styles.connDesc}>{conn.description}</p>

              <div className={styles.metaBox}>
                <div className={styles.metaRow}>
                  <span className={styles.metaKey}>E-mail verificado</span>
                  <span className={styles.metaVal}>
                    {conn.verifiedEmail ?? "Pendente"}
                  </span>
                </div>
                <div className={styles.metaRow}>
                  <span className={styles.metaKey}>Unidades sincronizadas</span>
                  <span className={`${styles.metaVal} tabular-nums`}>
                    {conn.syncedUnitsCount} CNPJ(s)
                  </span>
                </div>
                <div className={styles.metaRow}>
                  <span className={styles.metaKey}>Última verificação</span>
                  <span className={`${styles.metaVal} tabular-nums`}>
                    {conn.lastCheckedAt ?? "Não realizada"}
                  </span>
                </div>
              </div>

              {conn.status === "email_mismatch" ? (
                <div className={styles.mismatchBox}>
                  <strong style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                    <AlertTriangle size={15} />
                    Divergência de e-mail encontrada
                  </strong>
                  A conta informada (<strong>{conn.mismatchAttemptEmail}</strong>) não
                  coincide com o Gmail do dono autenticado ({session.email}). Nenhuma
                  unidade foi importada por segurança.
                </div>
              ) : null}

              <ul className={styles.capabilities}>
                {conn.capabilities.map((cap) => (
                  <li key={cap} className={styles.capabilityItem}>
                    <CheckCircle2 size={15} color="var(--vp-green-600)" style={{ flexShrink: 0 }} />
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>

              <div className={styles.cardActions}>
                <button
                  type="button"
                  className={
                    conn.status === "connected"
                      ? "vp-btn vp-btn-secondary"
                      : "vp-btn vp-btn-primary"
                  }
                  onClick={() => setModalAppId(conn.id)}
                  id={`btn-connect-${conn.id}`}
                >
                  {conn.status === "connected"
                    ? `Revisar conexão com ${conn.name}`
                    : conn.status === "email_mismatch"
                      ? `Tentar novamente (${conn.name})`
                      : `Conectar com ${conn.name}`}
                </button>

                {conn.status !== "available" ? (
                  <button
                    type="button"
                    className="vp-btn vp-btn-ghost vp-btn-sm"
                    onClick={() => resetConnection(conn.id)}
                  >
                    <RotateCcw size={14} />
                    <span>Resetar</span>
                  </button>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>

      {hasConnectedApp && availableUnits.length > 0 ? (
        <div className={styles.nextStepBanner}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <ShieldCheck size={20} color="var(--vp-green-700)" />
            <span style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--vp-green-700)" }}>
              Titularidade confirmada! Suas unidades já estão disponíveis no painel principal.
            </span>
          </div>
          <Link href="/app" className="vp-btn vp-btn-primary vp-btn-sm">
            <span>Abrir visão das unidades</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      ) : null}

      {activeConnection ? (
        <div
          className="vp-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="verify-modal-title"
          onClick={() => setModalAppId(null)}
        >
          <div
            className="vp-modal-dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 16 }}>
              <div>
                <h2
                  id="verify-modal-title"
                  style={{ margin: 0, fontSize: "1.18rem", fontWeight: 800, letterSpacing: "-0.02em" }}
                >
                  Verificar titularidade — {activeConnection.name}
                </h2>
                <p style={{ margin: "4px 0 0", fontSize: "0.86rem", color: "var(--vp-ink-500)" }}>
                  Confirmamos se o Gmail do dono no VoltePag! é o mesmo cadastrado como
                  titular no {activeConnection.name}.
                </p>
              </div>
              <button
                type="button"
                className="vp-btn vp-btn-ghost vp-btn-sm"
                style={{ width: 34, padding: 0, flexShrink: 0 }}
                onClick={() => setModalAppId(null)}
                aria-label="Fechar modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className={styles.metaBox} style={{ marginBottom: 16 }}>
              <div className={styles.metaRow}>
                <span className={styles.metaKey}>Gmail do dono (VoltePag!)</span>
                <span className={styles.metaVal}>{session.email}</span>
              </div>
              <div className={styles.metaRow}>
                <span className={styles.metaKey}>Estado atual</span>
                <StatusBadge tone={badgeForConnection(activeConnection.status).tone}>
                  {badgeForConnection(activeConnection.status).label}
                </StatusBadge>
              </div>
            </div>

            {activeConnection.status === "verifying" ? (
              <div className={styles.stateBox} style={{ marginBottom: 16 }}>
                <Loader2 size={28} color="var(--vp-green-600)" className={styles.spinIcon} />
                <strong style={{ fontSize: "0.95rem" }}>
                  Verificando e-mail do dono...
                </strong>
                <span style={{ fontSize: "0.82rem", color: "var(--vp-ink-500)" }}>
                  Comparando titularidade cadastrada no {activeConnection.name} com{" "}
                  {session.email}.
                </span>
              </div>
            ) : null}

            {activeConnection.status === "connected" ? (
              <div
                className={styles.stateBox}
                style={{
                  marginBottom: 16,
                  backgroundColor: "var(--vp-green-50)",
                  borderColor: "var(--vp-green-100)",
                }}
              >
                <CheckCircle2 size={28} color="var(--vp-green-600)" />
                <strong style={{ fontSize: "0.95rem", color: "var(--vp-green-700)" }}>
                  Conectado com titularidade confirmada
                </strong>
                <span style={{ fontSize: "0.82rem", color: "var(--vp-green-700)" }}>
                  {activeConnection.syncedUnitsCount} unidade(s) sincronizada(s) para{" "}
                  {activeConnection.verifiedEmail}.
                </span>
              </div>
            ) : null}

            {activeConnection.status === "email_mismatch" ? (
              <div className={styles.mismatchBox} style={{ marginBottom: 16 }}>
                <strong style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                  <AlertTriangle size={15} />
                  Divergência de e-mail
                </strong>
                O e-mail retornado pelo {activeConnection.name} (
                <strong>{activeConnection.mismatchAttemptEmail}</strong>) diverge de{" "}
                <strong>{session.email}</strong>. Solicite ao titular principal ou tente
                com o Gmail correspondente.
              </div>
            ) : null}

            <div className="vp-field" style={{ marginBottom: 16 }}>
              <label htmlFor="mismatch-email-input" className="vp-label">
                E-mail alternativo (usado apenas ao simular divergência)
              </label>
              <input
                id="mismatch-email-input"
                type="email"
                className="vp-input"
                value={mismatchEmail}
                onChange={(event) => setMismatchEmail(event.target.value)}
              />
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
              <button
                type="button"
                className="vp-btn vp-btn-danger-outline"
                disabled={activeConnection.status === "verifying"}
                onClick={() =>
                  startConnectionVerification(activeConnection.id, {
                    simulateMismatch: true,
                    attemptEmail: mismatchEmail,
                  })
                }
                id="btn-simulate-mismatch"
              >
                Simular divergência de e-mail
              </button>
              <button
                type="button"
                className="vp-btn vp-btn-primary"
                disabled={activeConnection.status === "verifying"}
                onClick={() =>
                  startConnectionVerification(activeConnection.id, {
                    simulateMismatch: false,
                  })
                }
                id="btn-confirm-owner-email"
              >
                Confirmar Gmail do dono
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function ConexoesPage() {
  return (
    <RoleGuard
      allowedRoles={["owner"]}
      title="Conexões exclusivas do Dono"
      description="Apenas o titular da rede pode conectar ou revisar vínculos com o ô!fluxo e o volte!sempre."
    >
      <ConexoesContent />
    </RoleGuard>
  );
}
