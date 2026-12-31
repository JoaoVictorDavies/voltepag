"use client";

import React, { useState } from "react";
import {
  Check,
  Eye,
  PauseCircle,
  PlayCircle,
  ShieldCheck,
  UserPlus,
  X,
} from "lucide-react";
import { RoleGuard } from "@/components/shell/RoleGuard";
import { StatusBadge, StatusTone } from "@/components/shell/StatusBadge";
import { useVoltePag } from "@/context/VoltePagContext";
import { MOCK_UNITS, UnitCnpj } from "@/data/mockData";
import styles from "./page.module.css";

type AccountantStatus = "Ativo" | "Pendente" | "Pausado" | "Revogado";
type PermissionId = "financeiro" | "fiscal" | "operacional";

interface AccountantAccess {
  id: string;
  name: string;
  email: string;
  unitIds: UnitCnpj["id"][];
  permissions: PermissionId[];
  status: AccountantStatus;
}

const OFFICE_AUTHORIZATIONS: Record<UnitCnpj["id"], string[]> = {
  "unit-jardins": ["Rotina Contábil", "Fiscal Integrado"],
  "unit-moema": ["Rotina Contábil"],
  "unit-pinheiros": ["Fiscal Integrado"],
};

const INITIAL_ACCOUNTANTS: AccountantAccess[] = [
  {
    id: "counter-01",
    name: "Contador Demo 01",
    email: "contador.demo01@example.com",
    unitIds: ["unit-jardins", "unit-moema"],
    permissions: ["financeiro", "fiscal"],
    status: "Ativo",
  },
  {
    id: "counter-02",
    name: "Contador Demo 02",
    email: "contador.demo02@example.com",
    unitIds: ["unit-jardins"],
    permissions: ["fiscal", "operacional"],
    status: "Pendente",
  },
  {
    id: "counter-03",
    name: "Contador Demo 03",
    email: "contador.demo03@example.com",
    unitIds: ["unit-pinheiros"],
    permissions: ["financeiro"],
    status: "Pausado",
  },
];

const PERMISSION_OPTIONS: Array<{ id: PermissionId; label: string }> = [
  { id: "financeiro", label: "Relatórios financeiros" },
  { id: "fiscal", label: "Documentos e rotinas fiscais" },
  { id: "operacional", label: "Dados operacionais da unidade" },
];

function statusTone(status: AccountantStatus): StatusTone {
  if (status === "Ativo") return "positive";
  if (status === "Pendente") return "warning";
  if (status === "Revogado") return "danger";
  return "neutral";
}

function ContabilidadeContent() {
  const { showToast } = useVoltePag();
  const [team, setTeam] = useState(INITIAL_ACCOUNTANTS);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [unitIds, setUnitIds] = useState<UnitCnpj["id"][]>(["unit-jardins"]);
  const [permissions, setPermissions] = useState<PermissionId[]>([
    "financeiro",
    "fiscal",
  ]);
  const [formError, setFormError] = useState<string | null>(null);

  const activeCount = team.filter((member) => member.status === "Ativo").length;
  const pendingCount = team.filter((member) => member.status === "Pendente").length;
  const authorizedCount = Object.keys(OFFICE_AUTHORIZATIONS).length;

  const getUnit = (id: UnitCnpj["id"]) =>
    MOCK_UNITS.find((unit) => unit.id === id) ?? MOCK_UNITS[0];

  const openCreateModal = () => {
    setEditingId(null);
    setName("");
    setEmail("");
    setUnitIds(["unit-jardins"]);
    setPermissions(["financeiro", "fiscal"]);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (member: AccountantAccess) => {
    setEditingId(member.id);
    setName(member.name);
    setEmail(member.email);
    setUnitIds([...member.unitIds]);
    setPermissions([...member.permissions]);
    setFormError(null);
    setModalOpen(true);
  };

  const toggleUnit = (unitId: UnitCnpj["id"]) => {
    setUnitIds((current) =>
      current.includes(unitId)
        ? current.filter((id) => id !== unitId)
        : [...current, unitId]
    );
  };

  const togglePermission = (permission: PermissionId) => {
    setPermissions((current) =>
      current.includes(permission)
        ? current.filter((item) => item !== permission)
        : [...current, permission]
    );
  };

  const handleSave = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim()) {
      setFormError("Informe o nome do contador.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setFormError("Informe um e-mail válido.");
      return;
    }
    if (unitIds.length === 0) {
      setFormError("Selecione ao menos um CNPJ autorizado.");
      return;
    }
    if (permissions.length === 0) {
      setFormError("Selecione ao menos uma permissão.");
      return;
    }

    const updatedAccess = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      unitIds,
      permissions,
    };

    if (editingId) {
      setTeam((current) =>
        current.map((member) =>
          member.id === editingId ? { ...member, ...updatedAccess } : member
        )
      );
      showToast("Acessos e permissões do contador atualizados.");
    } else {
      setTeam((current) => [
        {
          id: `counter-${Date.now()}`,
          ...updatedAccess,
          status: "Pendente",
        },
        ...current,
      ]);
      showToast("Acesso de contador criado em modo de demonstração.");
    }

    setModalOpen(false);
  };

  const changeStatus = (member: AccountantAccess) => {
    const nextStatus: AccountantStatus =
      member.status === "Ativo" ? "Pausado" : "Ativo";
    setTeam((current) =>
      current.map((item) =>
        item.id === member.id ? { ...item, status: nextStatus } : item
      )
    );
    showToast(`Acesso do contador atualizado para ${nextStatus}.`);
  };

  const revokeAccess = (member: AccountantAccess) => {
    setTeam((current) =>
      current.map((item) =>
        item.id === member.id ? { ...item, status: "Revogado" } : item
      )
    );
    showToast("Acesso do contador revogado nesta demonstração.");
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.kicker}>Espaço do escritório</p>
          <h1 className={styles.title}>Contabilidade</h1>
          <p className={styles.subtitle}>
            O dono autoriza cada contabilidade por CNPJ. Um mesmo CNPJ pode ter mais de
            um escritório autorizado; cada escritório gerencia e revoga os acessos dos
            seus contadores.
          </p>
        </div>
        <button
          type="button"
          className="vp-btn vp-btn-primary"
          onClick={openCreateModal}
          id="btn-criar-acesso-contador"
        >
          <UserPlus size={16} />
          <span>Criar acesso de contador</span>
        </button>
      </header>

      <section className={styles.summaryGrid} aria-label="Resumo da equipe">
        <article className={`vp-card ${styles.summaryCard}`}>
          <span className={styles.summaryLabel}>CNPJs autorizados</span>
          <span className={`${styles.summaryValue} tabular-nums`}>{authorizedCount}</span>
          <span className={styles.summaryHint}>Escopo concedido pelo dono</span>
        </article>
        <article className={`vp-card ${styles.summaryCard}`}>
          <span className={styles.summaryLabel}>Contadores ativos</span>
          <span className={`${styles.summaryValue} tabular-nums`}>{activeCount}</span>
          <span className={styles.summaryHint}>Gerenciados pelo escritório</span>
        </article>
        <article className={`vp-card ${styles.summaryCard}`}>
          <span className={styles.summaryLabel}>Convites pendentes</span>
          <span className={`${styles.summaryValue} tabular-nums`}>{pendingCount}</span>
          <span className={styles.summaryHint}>Aguardando aceite</span>
        </article>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <h2 className={styles.sectionTitle}>Lojas autorizadas pelo dono</h2>
            <p className={styles.sectionDescription}>
              A autorização é independente por empresa. A Matriz Jardins ilustra dois
              escritórios autorizados no mesmo CNPJ.
            </p>
          </div>
          <span className={styles.demoNote}>Dados fictícios de demonstração</span>
        </div>

        <div className={styles.authorizedGrid}>
          {MOCK_UNITS.map((unit) => (
            <article key={unit.id} className={`vp-card ${styles.authorizedCard}`}>
              <div className={styles.unitHeading}>
                <div>
                  <h3 className={styles.unitName}>{unit.shortName}</h3>
                  <p className={`${styles.unitCnpj} tabular-nums`}>{unit.cnpj}</p>
                </div>
                <StatusBadge tone="positive">Autorizado</StatusBadge>
              </div>
              <div className={styles.officeSection}>
                <span className={styles.officeLabel}>Contabilidades com acesso</span>
                <div className={styles.officeList}>
                  {OFFICE_AUTHORIZATIONS[unit.id].map((office) => (
                    <span key={office} className={styles.officeChip}>
                      <ShieldCheck size={13} />
                      {office}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <h2 className={styles.sectionTitle}>Contadores da equipe</h2>
            <p className={styles.sectionDescription}>
              Gerencie status, CNPJs e permissões dos acessos criados por este escritório.
            </p>
          </div>
          <span className={styles.demoNote}>Alterações ficam nesta sessão</span>
        </div>

        <div className={styles.desktopTableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Contador</th>
                <th>Escopo de CNPJs</th>
                <th>Status</th>
                <th>Permissões</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {team.map((member) => (
                <tr key={member.id}>
                  <td>
                    <div className={styles.memberName}>{member.name}</div>
                    <div className={styles.memberEmail}>{member.email}</div>
                  </td>
                  <td>
                    <div className={styles.scopeList}>
                      {member.unitIds.map((id) => (
                        <span key={id} className={`${styles.scopeChip} tabular-nums`}>
                          {getUnit(id).shortName} · {getUnit(id).cnpj}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>
                    <StatusBadge tone={statusTone(member.status)}>
                      {member.status}
                    </StatusBadge>
                  </td>
                  <td>
                    <span className={styles.permissionSummary}>
                      {member.permissions.length}{" "}
                      {member.permissions.length === 1 ? "permissão" : "permissões"}
                    </span>
                  </td>
                  <td>
                    <div className={styles.actions}>
                      {member.status !== "Revogado" ? (
                        <>
                          <button
                            type="button"
                            className="vp-btn vp-btn-secondary vp-btn-sm"
                            onClick={() => openEditModal(member)}
                          >
                            <Eye size={14} />
                            <span>Permissões</span>
                          </button>
                          <button
                            type="button"
                            className="vp-btn vp-btn-ghost vp-btn-sm"
                            onClick={() => changeStatus(member)}
                            aria-label={
                              member.status === "Ativo"
                                ? `Pausar ${member.name}`
                                : `Ativar ${member.name}`
                            }
                          >
                            {member.status === "Ativo" ? (
                              <PauseCircle size={15} />
                            ) : (
                              <PlayCircle size={15} />
                            )}
                          </button>
                          <button
                            type="button"
                            className="vp-btn vp-btn-ghost vp-btn-sm"
                            onClick={() => revokeAccess(member)}
                          >
                            Revogar
                          </button>
                        </>
                      ) : (
                        <span className={styles.revokedNote}>Acesso encerrado</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={styles.mobileCards}>
          {team.map((member) => (
            <article key={member.id} className={`vp-card ${styles.memberCard}`}>
              <div className={styles.memberCardHeader}>
                <div>
                  <div className={styles.memberName}>{member.name}</div>
                  <div className={styles.memberEmail}>{member.email}</div>
                </div>
                <StatusBadge tone={statusTone(member.status)}>
                  {member.status}
                </StatusBadge>
              </div>
              <div className={styles.mobileDetail}>
                <strong>CNPJs:</strong>{" "}
                {member.unitIds.map((id) => getUnit(id).shortName).join(", ")}
              </div>
              <div className={styles.mobileDetail}>
                <strong>Permissões:</strong> {member.permissions.length}{" "}
                {member.permissions.length === 1 ? "permissão" : "permissões"}
              </div>
              {member.status !== "Revogado" ? (
                <div className={styles.mobileActions}>
                  <button
                    type="button"
                    className="vp-btn vp-btn-secondary vp-btn-sm"
                    onClick={() => openEditModal(member)}
                  >
                    <Eye size={14} />
                    <span>Revisar permissões</span>
                  </button>
                  <button
                    type="button"
                    className="vp-btn vp-btn-ghost vp-btn-sm"
                    onClick={() => changeStatus(member)}
                  >
                    {member.status === "Ativo" ? "Pausar" : "Ativar"}
                  </button>
                  <button
                    type="button"
                    className="vp-btn vp-btn-ghost vp-btn-sm"
                    onClick={() => revokeAccess(member)}
                  >
                    Revogar
                  </button>
                </div>
              ) : (
                <span className={styles.revokedNote}>Acesso encerrado</span>
              )}
            </article>
          ))}
        </div>
      </section>

      {modalOpen ? (
        <div className={styles.modalBackdrop}>
          <section
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="accountant-modal-title"
          >
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.kicker}>
                  {editingId ? "Revisão de acesso" : "Novo acesso"}
                </p>
                <h2 className={styles.modalTitle} id="accountant-modal-title">
                  {editingId ? "Permissões do contador" : "Criar acesso de contador"}
                </h2>
              </div>
              <button
                type="button"
                className={styles.closeButton}
                aria-label="Fechar"
                onClick={() => setModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className={styles.form}>
              <div className={styles.formField}>
                <label htmlFor="accountant-name" className="vp-label">
                  Nome do contador
                </label>
                <input
                  id="accountant-name"
                  className="vp-input"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="name"
                />
              </div>
              <div className={styles.formField}>
                <label htmlFor="accountant-email" className="vp-label">
                  E-mail
                </label>
                <input
                  id="accountant-email"
                  type="email"
                  className="vp-input"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                />
              </div>

              <fieldset className={styles.fieldset}>
                <legend className={styles.fieldsetTitle}>CNPJs no escopo</legend>
                <div className={styles.optionGrid}>
                  {MOCK_UNITS.map((unit) => (
                    <label key={unit.id} className={styles.checkboxOption}>
                      <input
                        type="checkbox"
                        checked={unitIds.includes(unit.id)}
                        onChange={() => toggleUnit(unit.id)}
                      />
                      <span>
                        <strong>{unit.shortName}</strong>
                        <small className="tabular-nums">{unit.cnpj}</small>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className={styles.fieldset}>
                <legend className={styles.fieldsetTitle}>Permissões do contador</legend>
                <div className={styles.optionGrid}>
                  {PERMISSION_OPTIONS.map((permission) => (
                    <label key={permission.id} className={styles.checkboxOption}>
                      <input
                        type="checkbox"
                        checked={permissions.includes(permission.id)}
                        onChange={() => togglePermission(permission.id)}
                      />
                      <span>{permission.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {formError ? (
                <p className={styles.formError} role="alert">
                  {formError}
                </p>
              ) : null}

              <div className={styles.modalActions}>
                <button
                  type="button"
                  className="vp-btn vp-btn-secondary"
                  onClick={() => setModalOpen(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="vp-btn vp-btn-primary">
                  <Check size={15} />
                  <span>{editingId ? "Salvar permissões" : "Criar acesso"}</span>
                </button>
              </div>
            </form>
          </section>
        </div>
      ) : null}
    </div>
  );
}

export default function ContabilidadePage() {
  return (
    <RoleGuard
      allowedRoles={["accountant"]}
      title="Acesso contábil"
      description="Entre na demonstração de Contabilidade para consultar os CNPJs autorizados e gerenciar a equipe."
    >
      <ContabilidadeContent />
    </RoleGuard>
  );
}
