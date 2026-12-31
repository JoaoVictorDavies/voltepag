"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Link2,
  Lock,
  PlusCircle,
  RefreshCw,
} from "lucide-react";
import { useVoltePag } from "@/context/VoltePagContext";
import { OWNER_PROFILE } from "@/data/mockData";
import { formatBRL, formatDateBR, formatPercent } from "@/lib/formatters";
import { StatusBadge } from "@/components/shell/StatusBadge";
import { PwaInstallButton } from "@/components/pwa/PwaInstallButton";
import styles from "./page.module.css";

function statusToneForEvent(status: string) {
  if (status === "Liquidado" || status === "Conciliado") return "positive" as const;
  if (status === "Agendado") return "info" as const;
  return "warning" as const;
}

export default function AppHomePage() {
  const {
    session,
    availableUnits,
    activeUnit,
    connections,
    switchContext,
    toggleChecklistItem,
  } = useVoltePag();

  if (session.role === "accountant") {
    return (
      <div className={`vp-card ${styles.emptyCard}`}>
        <h1 className={styles.title}>Acesse o espaço da Contabilidade</h1>
        <p className={styles.subtitle}>
          Consulte os CNPJs autorizados pelo dono e gerencie os acessos da sua equipe.
        </p>
        <Link href="/app/contabilidade" className="vp-btn vp-btn-primary">
          <span>Abrir Contabilidade</span>
          <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  // Caso o usuário esteja no contexto Licenciado mas acessou /app diretamente
  if (session.role === "licensee" || session.contextId === "licensee") {
    return (
      <div className={`vp-card ${styles.emptyCard}`}>
        <h1 className={styles.title}>Você está no contexto Carteira Licenciado</h1>
        <p className={styles.subtitle}>
          Acesse a área dedicada para visualizar faturas, composição de split, extrato de
          comissões e relatórios exportáveis.
        </p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
          <Link href="/app/licenciado" className="vp-btn vp-btn-primary">
            <span>Abrir Carteira Licenciado</span>
            <ArrowRight size={16} />
          </Link>
          <button
            type="button"
            className="vp-btn vp-btn-secondary"
            onClick={() => switchContext("network")}
          >
            Voltar para Minha Rede
          </button>
        </div>
      </div>
    );
  }

  // Dono sem CNPJs vinculados
  if (availableUnits.length === 0) {
    return (
      <div className={`vp-card ${styles.emptyCard}`}>
        <span
          style={{
            width: 52,
            height: 52,
            borderRadius: 16,
            backgroundColor: "var(--vp-green-50)",
            color: "var(--vp-green-700)",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Link2 size={24} />
        </span>
        <h1 className={styles.title}>Nenhum CNPJ conectado ainda</h1>
        <p className={styles.subtitle}>
          Conecte seu <strong>ô!fluxo</strong> ou <strong>volte!sempre</strong> validando
          a titularidade pelo Gmail <strong>{session.email}</strong> para liberar o painel
          operacional.
        </p>
        <Link href="/app/conexoes" className="vp-btn vp-btn-primary">
          <PlusCircle size={16} />
          <span>Ir para Conexões</span>
        </Link>
      </div>
    );
  }

  // Visão focada de Unidade específica ou Gerente
  if (activeUnit || session.role === "manager") {
    const unit = activeUnit ?? availableUnits[0];
    const doneCount = unit.closingChecklist.filter((i) => i.done).length;

    return (
      <div className={styles.page}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>{unit.legalName}</h1>
            <p className={`${styles.subtitle} tabular-nums`}>
              CNPJ {unit.cnpj} · {unit.cityState} · Atualizado {unit.lastSyncAt}
            </p>
          </div>
          {session.role === "owner" && availableUnits.length > 1 ? (
            <button
              type="button"
              className="vp-btn vp-btn-secondary vp-btn-sm"
              onClick={() => switchContext("network")}
            >
              Ver Minha Rede consolidada
            </button>
          ) : null}
        </div>

        {session.role === "manager" ? (
          <div className={styles.noticeBanner}>
            <Lock size={16} color="var(--volte-moss)" style={{ flexShrink: 0 }} />
            <span>
              <strong>Escopo de Gerente:</strong> seu acesso está restrito a esta unidade
              convidada. Configurações de rede, conexões e assinaturas ficam visíveis
              apenas para o Dono.
            </span>
          </div>
        ) : null}

        <div className={styles.kpiGrid}>
          <div className={`vp-card ${styles.kpiCard}`}>
            <span className={styles.kpiLabel}>Operacional conciliado (ciclo)</span>
            <span className={`${styles.kpiValue} tabular-nums`}>
              {formatBRL(unit.netOperationalValue)}
            </span>
            <span className={`${styles.kpiFoot} ${styles.kpiFootPositive}`}>
              Dados fictícios de demonstração
            </span>
          </div>
          <div className={`vp-card ${styles.kpiCard}`}>
            <span className={styles.kpiLabel}>Recebíveis programados</span>
            <span className={`${styles.kpiValue} tabular-nums`}>
              {formatBRL(unit.receivablesValue)}
            </span>
            <span className={styles.kpiFoot}>Previsão consolidada multi-rede</span>
          </div>
          <div className={`vp-card ${styles.kpiCard}`}>
            <span className={styles.kpiLabel}>Taxa de conciliação TEF</span>
            <span className={`${styles.kpiValue} tabular-nums`}>
              {formatPercent(unit.tefConciliatedPct)}
            </span>
            <span className={styles.kpiFoot}>Lotes conferidos no período</span>
          </div>
          <div className={`vp-card ${styles.kpiCard}`}>
            <span className={styles.kpiLabel}>Pendências operacionais</span>
            <span className={`${styles.kpiValue} tabular-nums`}>{unit.pendingItems}</span>
            <span className={styles.kpiFoot}>
              {unit.systems.join(" · ")}
            </span>
          </div>
        </div>

        <div className={styles.splitColumns}>
          <section className={`vp-card ${styles.panelCard}`}>
            <div className={styles.panelHeader}>
              <h2 className={styles.sectionTitle}>Movimento operacional da unidade</h2>
              <StatusBadge tone="positive">Sincronizado</StatusBadge>
            </div>
            <div className={styles.eventList}>
              {unit.dailyEvents.map((ev) => (
                <div key={ev.id} className={styles.eventRow}>
                  <div style={{ minWidth: 0 }}>
                    <div className={styles.eventTitle}>{ev.title}</div>
                    <div className={`${styles.eventMeta} tabular-nums`}>
                      {formatDateBR(ev.date)} · {ev.source}
                    </div>
                  </div>
                  <div className={styles.eventRight}>
                    {ev.kind === "sync" ? (
                      <span className={styles.eventMeta}>
                        <RefreshCw
                          size={12}
                          style={{ display: "inline", verticalAlign: "-2px", marginRight: 4 }}
                        />
                        Evento
                      </span>
                    ) : (
                      <span
                        className={`${styles.eventAmount} tabular-nums${
                          ev.amount < 0 ? ` ${styles.eventAmountOut}` : ""
                        }`}
                      >
                        {formatBRL(ev.amount)}
                      </span>
                    )}
                    <StatusBadge tone={statusToneForEvent(ev.status)}>
                      {ev.status}
                    </StatusBadge>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className={`vp-card ${styles.panelCard}`}>
            <div className={styles.panelHeader}>
              <h2 className={styles.sectionTitle}>Checklist de fechamento</h2>
              <span className="tabular-nums" style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--vp-green-700)" }}>
                {doneCount}/{unit.closingChecklist.length}
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {unit.closingChecklist.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`${styles.checklistItem}${
                    item.done ? ` ${styles.checklistItemDone}` : ""
                  }`}
                  onClick={() => toggleChecklistItem(unit.id, item.id)}
                >
                  {item.done ? (
                    <CheckCircle2 size={18} color="var(--vp-green-600)" style={{ flexShrink: 0 }} />
                  ) : (
                    <Circle size={18} color="var(--vp-ink-400)" style={{ flexShrink: 0 }} />
                  )}
                  <span
                    style={{
                      fontSize: "0.86rem",
                      fontWeight: 600,
                      color: item.done ? "var(--vp-green-700)" : "var(--vp-ink-900)",
                    }}
                  >
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    );
  }

  // Visão consolidada Minha Rede (Multi-CNPJ)
  const totalNet = availableUnits.reduce((acc, u) => acc + u.netOperationalValue, 0);
  const totalReceivables = availableUnits.reduce((acc, u) => acc + u.receivablesValue, 0);
  const avgTef =
    availableUnits.reduce((acc, u) => acc + u.tefConciliatedPct, 0) /
    availableUnits.length;
  const totalPending = availableUnits.reduce((acc, u) => acc + u.pendingItems, 0);
  const connectedCount = connections.filter((c) => c.status === "connected").length;
  const mergedEvents = availableUnits
    .flatMap((u) =>
      u.dailyEvents.map((ev) => ({ ...ev, unitName: u.shortName }))
    )
    .slice(0, 6);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>{OWNER_PROFILE.networkName}</h1>
          <p className={`${styles.subtitle} tabular-nums`}>
            Visão consolidada · {availableUnits.length} CNPJs ativos · {connectedCount}/2
            integrações conectadas
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link href="/app/conexoes" className="vp-btn vp-btn-secondary vp-btn-sm">
            <Link2 size={15} />
            <span>Gerenciar conexões</span>
          </Link>
          <PwaInstallButton variant="compact" label="Instalar PWA" />
        </div>
      </div>

      <div className={styles.kpiGrid}>
        <div className={`vp-card ${styles.kpiCard}`}>
          <span className={styles.kpiLabel}>Operacional conciliado (rede)</span>
          <span className={`${styles.kpiValue} tabular-nums`}>{formatBRL(totalNet)}</span>
          <span className={`${styles.kpiFoot} ${styles.kpiFootPositive}`}>
            Somatório das {availableUnits.length} unidades
          </span>
        </div>
        <div className={`vp-card ${styles.kpiCard}`}>
          <span className={styles.kpiLabel}>Recebíveis programados</span>
          <span className={`${styles.kpiValue} tabular-nums`}>
            {formatBRL(totalReceivables)}
          </span>
          <span className={styles.kpiFoot}>Previsão multiadquirentes / TEF</span>
        </div>
        <div className={`vp-card ${styles.kpiCard}`}>
          <span className={styles.kpiLabel}>Conciliação TEF média</span>
          <span className={`${styles.kpiValue} tabular-nums`}>
            {formatPercent(avgTef)}
          </span>
          <span className={styles.kpiFoot}>Conferência automatizada</span>
        </div>
        <div className={`vp-card ${styles.kpiCard}`}>
          <span className={styles.kpiLabel}>Pendências abertas</span>
          <span className={`${styles.kpiValue} tabular-nums`}>{totalPending}</span>
          <span className={styles.kpiFoot}>Revisão operacional</span>
        </div>
      </div>

      <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <h2 className={styles.sectionTitle}>Unidades da rede (clique para filtrar)</h2>
        <div className={styles.unitsGrid}>
          {availableUnits.map((unit) => (
            <button
              key={unit.id}
              type="button"
              className={styles.unitCard}
              onClick={() => switchContext(unit.id)}
            >
              <div className={styles.unitTop}>
                <div>
                  <div className={styles.unitName}>{unit.shortName}</div>
                  <div className={`${styles.unitCnpj} tabular-nums`}>{unit.cnpj}</div>
                </div>
                <StatusBadge tone={unit.pendingItems > 1 ? "warning" : "positive"}>
                  {unit.pendingItems > 1 ? `${unit.pendingItems} pend.` : "Em dia"}
                </StatusBadge>
              </div>
              <div className={styles.unitTags}>
                {unit.systems.map((sys) => (
                  <span key={sys} className={styles.chip}>
                    {sys}
                  </span>
                ))}
              </div>
              <div className={styles.unitMetrics}>
                <span className={`${styles.unitMoney} tabular-nums`}>
                  {formatBRL(unit.netOperationalValue)}
                </span>
                <span className={`${styles.unitCnpj} tabular-nums`}>
                  TEF {formatPercent(unit.tefConciliatedPct)}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <div className={styles.splitColumns}>
        <section className={`vp-card ${styles.panelCard}`}>
          <div className={styles.panelHeader}>
            <h2 className={styles.sectionTitle}>Extrato operacional recente</h2>
            <span className={styles.unitCnpj}>Dados fictícios</span>
          </div>
          <div className={styles.eventList}>
            {mergedEvents.map((ev) => (
              <div key={ev.id} className={styles.eventRow}>
                <div style={{ minWidth: 0 }}>
                  <div className={styles.eventTitle}>{ev.title}</div>
                  <div className={`${styles.eventMeta} tabular-nums`}>
                    {formatDateBR(ev.date)} · {ev.unitName} · {ev.source}
                  </div>
                </div>
                <div className={styles.eventRight}>
                  {ev.kind === "sync" ? (
                    <span className={styles.eventMeta}>Sincronização</span>
                  ) : (
                    <span
                      className={`${styles.eventAmount} tabular-nums${
                        ev.amount < 0 ? ` ${styles.eventAmountOut}` : ""
                      }`}
                    >
                      {formatBRL(ev.amount)}
                    </span>
                  )}
                  <StatusBadge tone={statusToneForEvent(ev.status)}>
                    {ev.status}
                  </StatusBadge>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={`vp-card ${styles.panelCard}`}>
          <div className={styles.panelHeader}>
            <h2 className={styles.sectionTitle}>Status das integrações</h2>
            <Link href="/app/conexoes" style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--vp-green-700)" }}>
              Abrir
            </Link>
          </div>
          <div className={styles.eventList}>
            {connections.map((conn) => (
              <div key={conn.id} className={styles.eventRow}>
                <div>
                  <div className={styles.eventTitle}>{conn.name}</div>
                  <div className={styles.eventMeta}>
                    {conn.status === "connected"
                      ? `${conn.syncedUnitsCount} unidade(s) verificada(s)`
                      : conn.status === "email_mismatch"
                        ? "Divergência de e-mail"
                        : "Aguardando conexão do dono"}
                  </div>
                </div>
                <StatusBadge
                  tone={
                    conn.status === "connected"
                      ? "positive"
                      : conn.status === "email_mismatch"
                        ? "danger"
                        : conn.status === "verifying"
                          ? "info"
                          : "neutral"
                  }
                >
                  {conn.status === "connected"
                    ? "Conectado"
                    : conn.status === "email_mismatch"
                      ? "Divergência"
                      : conn.status === "verifying"
                        ? "Verificando"
                        : "Disponível"}
                </StatusBadge>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
