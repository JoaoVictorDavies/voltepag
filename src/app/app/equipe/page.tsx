"use client";

import React, { useState } from "react";
import {
  Mail,
  PauseCircle,
  PlayCircle,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { RoleGuard } from "@/components/shell/RoleGuard";
import { StatusBadge, StatusTone } from "@/components/shell/StatusBadge";
import { useVoltePag } from "@/context/VoltePagContext";
import { MOCK_UNITS, ManagerStatus, UnitCnpj } from "@/data/mockData";
import { formatDateBR } from "@/lib/formatters";
import styles from "./page.module.css";

function toneForStatus(status: ManagerStatus): StatusTone {
  if (status === "Ativo") return "positive";
  if (status === "Pendente") return "warning";
  return "neutral";
}

function EquipeContent() {
  const {
    managers,
    inviteManager,
    updateManagerStatus,
    resendManagerInvite,
    removeManager,
  } = useVoltePag();

  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [unitId, setUnitId] = useState<UnitCnpj["id"]>("unit-moema");
  const [formError, setFormError] = useState<string | null>(null);

  const countActive = managers.filter((m) => m.status === "Ativo").length;
  const countPending = managers.filter((m) => m.status === "Pendente").length;
  const countPaused = managers.filter((m) => m.status === "Pausado").length;

  const getUnitLabel = (id: UnitCnpj["id"]) =>
    MOCK_UNITS.find((u) => u.id === id) ?? MOCK_UNITS[0];

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      setFormError("Informe o nome completo do gerente.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setFormError("Informe um e-mail válido para envio do convite.");
      return;
    }
    inviteManager({ name, email, unitId });
    setName("");
    setEmail("");
    setUnitId("unit-moema");
    setFormError(null);
    setModalOpen(false);
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Equipe e gerentes</h1>
          <p className={styles.subtitle}>
            Convide gerentes diretamente pelo VoltePag! com acesso restrito ao CNPJ da
            unidade designada.
          </p>
        </div>
        <button
          type="button"
          className="vp-btn vp-btn-primary"
          onClick={() => setModalOpen(true)}
          id="btn-convidar-gerente"
        >
          <UserPlus size={16} />
          <span>Convidar gerente</span>
        </button>
      </div>

      <div className={styles.summaryRow}>
        <div className={`vp-card ${styles.summaryCard}`}>
          <span className={styles.summaryLabel}>Ativos</span>
          <span className={`${styles.summaryVal} tabular-nums`}>{countActive}</span>
        </div>
        <div className={`vp-card ${styles.summaryCard}`}>
          <span className={styles.summaryLabel}>Pendentes</span>
          <span className={`${styles.summaryVal} tabular-nums`}>{countPending}</span>
        </div>
        <div className={`vp-card ${styles.summaryCard}`}>
          <span className={styles.summaryLabel}>Pausados</span>
          <span className={`${styles.summaryVal} tabular-nums`}>{countPaused}</span>
        </div>
      </div>

      <div className={`vp-card ${styles.desktopTableWrap}`}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Gerente</th>
              <th>Unidade / CNPJ</th>
              <th>Status</th>
              <th>Último acesso</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {managers.map((mgr) => {
              const unit = getUnitLabel(mgr.unitId);
              return (
                <tr key={mgr.id}>
                  <td>
                    <div className={styles.nameCell}>{mgr.name}</div>
                    <div className={styles.emailCell}>{mgr.email}</div>
                  </td>
                  <td>
                    <div className={styles.nameCell}>{unit.shortName}</div>
                    <div className={`${styles.emailCell} tabular-nums`}>{unit.cnpj}</div>
                  </td>
                  <td>
                    <StatusBadge tone={toneForStatus(mgr.status)}>
                      {mgr.status}
                    </StatusBadge>
                  </td>
                  <td className="tabular-nums" style={{ fontSize: "0.82rem", color: "var(--vp-ink-500)" }}>
                    {mgr.lastAccess}
                    <div style={{ fontSize: "0.73rem" }}>
                      Convite: {formatDateBR(mgr.invitedAt)}
                    </div>
                  </td>
                  <td>
                    <div className={styles.actionsCell}>
                      {mgr.status === "Pendente" ? (
                        <button
                          type="button"
                          className="vp-btn vp-btn-secondary vp-btn-sm"
                          onClick={() => resendManagerInvite(mgr.id)}
                        >
                          <Mail size={14} />
                          <span>Reenviar</span>
                        </button>
                      ) : mgr.status === "Ativo" ? (
                        <button
                          type="button"
                          className="vp-btn vp-btn-secondary vp-btn-sm"
                          onClick={() => updateManagerStatus(mgr.id, "Pausado")}
                        >
                          <PauseCircle size={14} />
                          <span>Pausar</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="vp-btn vp-btn-secondary vp-btn-sm"
                          onClick={() => updateManagerStatus(mgr.id, "Ativo")}
                        >
                          <PlayCircle size={14} />
                          <span>Ativar</span>
                        </button>
                      )}
                      <button
                        type="button"
                        className="vp-btn vp-btn-ghost vp-btn-sm"
                        onClick={() => removeManager(mgr.id)}
                        aria-label={`Remover ${mgr.name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className={styles.mobileCards}>
        {managers.map((mgr) => {
          const unit = getUnitLabel(mgr.unitId);
          return (
            <article key={mgr.id} className={`vp-card ${styles.mobileCard}`}>
              <div className={styles.mobileTop}>
                <div>
                  <div className={styles.nameCell}>{mgr.name}</div>
                  <div className={styles.emailCell}>{mgr.email}</div>
                </div>
                <StatusBadge tone={toneForStatus(mgr.status)}>{mgr.status}</StatusBadge>
              </div>
              <div style={{ fontSize: "0.82rem", color: "var(--vp-ink-700)" }}>
                <strong>{unit.shortName}</strong> ·{" "}
                <span className="tabular-nums">{unit.cnpj}</span>
              </div>
              <div className={styles.actionsCell}>
                {mgr.status === "Pendente" ? (
                  <button
                    type="button"
                    className="vp-btn vp-btn-secondary vp-btn-sm"
                    onClick={() => resendManagerInvite(mgr.id)}
                  >
                    <Mail size={14} />
                    <span>Reenviar convite</span>
                  </button>
                ) : mgr.status === "Ativo" ? (
                  <button
                    type="button"
                    className="vp-btn vp-btn-secondary vp-btn-sm"
                    onClick={() => updateManagerStatus(mgr.id, "Pausado")}
                  >
                    <PauseCircle size={14} />
                    <span>Pausar</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="vp-btn vp-btn-secondary vp-btn-sm"
                    onClick={() => updateManagerStatus(mgr.id, "Ativo")}
                  >
                    <PlayCircle size={14} />
                    <span>Ativar</span>
                  </button>
                )}
                <button
                  type="button"
                  className="vp-btn vp-btn-danger-outline vp-btn-sm"
                  onClick={() => removeManager(mgr.id)}
                >
                  Remover
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {modalOpen ? (
        <div
          className="vp-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="invite-modal-title"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="vp-modal-dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 16 }}>
              <div>
                <h2
                  id="invite-modal-title"
                  style={{ margin: 0, fontSize: "1.18rem", fontWeight: 800, letterSpacing: "-0.02em" }}
                >
                  Convidar gerente por unidade
                </h2>
                <p style={{ margin: "4px 0 0", fontSize: "0.85rem", color: "var(--vp-ink-500)" }}>
                  O acesso será limitado ao CNPJ selecionado abaixo.
                </p>
              </div>
              <button
                type="button"
                className="vp-btn vp-btn-ghost vp-btn-sm"
                style={{ width: 34, padding: 0 }}
                onClick={() => setModalOpen(false)}
                aria-label="Fechar modal"
              >
                <X size={18} />
              </button>
            </div>

            <form className={styles.formStack} onSubmit={handleSubmit}>
              <div className="vp-field">
                <label htmlFor="mgr-name" className="vp-label">
                  Nome do gerente
                </label>
                <input
                  id="mgr-name"
                  type="text"
                  className="vp-input"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Ex.: Juliana Ribeiro"
                />
              </div>

              <div className="vp-field">
                <label htmlFor="mgr-email" className="vp-label">
                  E-mail (Google / Gmail recomendado)
                </label>
                <input
                  id="mgr-email"
                  type="email"
                  className="vp-input"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="gerente@gmail.com"
                />
              </div>

              <div className="vp-field">
                <label htmlFor="mgr-unit" className="vp-label">
                  Unidade / CNPJ autorizado
                </label>
                <select
                  id="mgr-unit"
                  className="vp-select"
                  value={unitId}
                  onChange={(event) => setUnitId(event.target.value as UnitCnpj["id"])}
                >
                  {MOCK_UNITS.map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      {unit.shortName} — {unit.cnpj}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.permissionNote}>
                <strong>Permissões incluídas:</strong> visualizar movimento diário e
                checklist de fechamento da unidade. Não acessa conexões, equipe,
                assinaturas nem outros CNPJs da rede.
              </div>

              {formError ? (
                <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--vp-danger-ink)", fontWeight: 600 }}>
                  {formError}
                </p>
              ) : null}

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, paddingTop: 4 }}>
                <button
                  type="button"
                  className="vp-btn vp-btn-secondary"
                  onClick={() => setModalOpen(false)}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="vp-btn vp-btn-primary"
                  id="btn-enviar-convite"
                >
                  Enviar convite
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function EquipePage() {
  return (
    <RoleGuard
      allowedRoles={["owner"]}
      title="Gestão de equipe exclusiva do Dono"
      description="Convites e pausas de gerentes por CNPJ são gerenciados somente pelo titular da rede."
    >
      <EquipeContent />
    </RoleGuard>
  );
}
