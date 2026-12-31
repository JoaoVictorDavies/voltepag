"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ShieldCheck,
} from "lucide-react";
import { PoweredByVolteBadge, VoltePagLogo } from "@/components/brand/VoltePagLogo";
import { useVoltePag } from "@/context/VoltePagContext";
import {
  ACCOUNTANT_PROFILE,
  DemoScenario,
  MANAGER_PROFILE,
  OWNER_PROFILE,
} from "@/data/mockData";
import styles from "./page.module.css";

interface ScenarioMeta {
  id: DemoScenario;
  title: string;
  desc: string;
  routeLabel: string;
  targetPath: string;
  roleLabel: string;
  scopeLabel: string;
  defaultEmail: string;
}

const SCENARIOS: ScenarioMeta[] = [
  {
    id: "owner_multi",
    title: "Dono · Múltiplos CNPJs (3 unidades)",
    desc: "Rede Brisa Urbana com matriz e duas filiais já sincronizadas.",
    routeLabel: "→ /app",
    targetPath: "/app",
    roleLabel: "Dono Multi-CNPJ",
    scopeLabel: "Visão consolidada (3 CNPJs)",
    defaultEmail: OWNER_PROFILE.email,
  },
  {
    id: "owner_single",
    title: "Dono · 1 CNPJ vinculado",
    desc: "Acesso focado diretamente na Matriz Jardins.",
    routeLabel: "→ /app",
    targetPath: "/app",
    roleLabel: "Dono",
    scopeLabel: "Unidade Matriz Jardins (41.829.304/0001-12)",
    defaultEmail: OWNER_PROFILE.email,
  },
  {
    id: "owner_zero",
    title: "Dono · 0 CNPJs (primeiro acesso)",
    desc: "Sem sistema vinculado ainda; abre fluxo de conexão ô!fluxo / volte!sempre.",
    routeLabel: "→ /app/conexoes",
    targetPath: "/app/conexoes",
    roleLabel: "Dono",
    scopeLabel: "Aguardando verificação de titularidade",
    defaultEmail: OWNER_PROFILE.email,
  },
  {
    id: "manager",
    title: "Gerente convidado",
    desc: "Convite ativo direto pelo VoltePag! restrito à Unidade Moema.",
    routeLabel: "→ /app",
    targetPath: "/app",
    roleLabel: "Gerente",
    scopeLabel: "Restrito à Unidade Moema (41.829.304/0002-01)",
    defaultEmail: MANAGER_PROFILE.email,
  },
  {
    id: "accountant",
    title: "Contabilidade",
    desc: "CNPJs autorizados pelo dono e equipe de contadores gerenciada pelo escritório.",
    routeLabel: "→ /app/contabilidade",
    targetPath: "/app/contabilidade",
    roleLabel: "Contabilidade",
    scopeLabel: "Lojas autorizadas com acessos separados por equipe",
    defaultEmail: ACCOUNTANT_PROFILE.email,
  },
];

function isValidDemoScenario(value: string | null): value is DemoScenario {
  return SCENARIOS.some((item) => item.id === value);
}

function EntrarContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialDemoParam = searchParams.get("demo");
  const initialScenario: DemoScenario = isValidDemoScenario(initialDemoParam)
    ? initialDemoParam
    : "owner_multi";

  const { loginWithScenario } = useVoltePag();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedScenario, setSelectedScenario] = useState<DemoScenario>(initialScenario);
  const [email, setEmail] = useState(
    SCENARIOS.find((s) => s.id === initialScenario)?.defaultEmail ?? OWNER_PROFILE.email
  );

  const currentMeta =
    SCENARIOS.find((s) => s.id === selectedScenario) ?? SCENARIOS[0];

  const handleQuickDemo = (scenario: DemoScenario) => {
    const meta = SCENARIOS.find((s) => s.id === scenario);
    const target = loginWithScenario(scenario, meta?.defaultEmail);
    router.push(target);
  };

  const handleSelectScenario = (scenario: DemoScenario) => {
    setSelectedScenario(scenario);
    const meta = SCENARIOS.find((s) => s.id === scenario);
    if (meta) setEmail(meta.defaultEmail);
  };

  const handleConfirmEnter = () => {
    const target = loginWithScenario(selectedScenario, email);
    router.push(target);
  };

  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <VoltePagLogo size="md" />
          <PoweredByVolteBadge />
        </Link>
        <Link href="/" className="vp-btn vp-btn-ghost vp-btn-sm">
          <ArrowLeft size={15} />
          <span>Voltar</span>
        </Link>
      </header>

      <main className={styles.main}>
        <section className={styles.card} aria-label="Acesso VoltePag!">
          <div className={styles.stepper} aria-label="Etapas de acesso">
            <div className={`${styles.stepItem}${step === 1 ? ` ${styles.stepItemActive}` : ""}`}>
              <span className={styles.stepDot}>{step > 1 ? <Check size={12} /> : "1"}</span>
              <span className={styles.stepLabelText}>Google / Gmail</span>
            </div>
            <div className={`${styles.stepItem}${step === 2 ? ` ${styles.stepItemActive}` : ""}`}>
              <span className={styles.stepDot}>{step > 2 ? <Check size={12} /> : "2"}</span>
              <span className={styles.stepLabelText}>CNPJ / Convite</span>
            </div>
            <div className={`${styles.stepItem}${step === 3 ? ` ${styles.stepItemActive}` : ""}`}>
              <span className={styles.stepDot}>3</span>
              <span className={styles.stepLabelText}>Confirmação</span>
            </div>
          </div>

          {step === 1 ? (
            <>
              <div>
                <h1 className={styles.heading}>Entrar no VoltePag!</h1>
                <p className={styles.subtitle}>
                  Identificamos sua titularidade de CNPJs ou convite ativo usando seu
                  e-mail Google / Gmail. Fluxo simulado para demonstração.
                </p>
              </div>

              <button
                type="button"
                className={styles.googleBtn}
                onClick={() => setStep(2)}
                id="btn-continuar-google"
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 999,
                    backgroundColor: "var(--vp-green-50)",
                    color: "var(--vp-green-700)",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 800,
                    fontSize: "0.84rem",
                  }}
                >
                  G
                </span>
                <span>Continuar com Google / Gmail</span>
              </button>

              <div className={styles.dividerRow}>
                <span className={styles.dividerLine} />
                <span>ou confirmar e-mail</span>
                <span className={styles.dividerLine} />
              </div>

              <div className="vp-field">
                <label htmlFor="login-email" className="vp-label">
                  E-mail do dono, gerente ou contador
                </label>
                <input
                  id="login-email"
                  type="email"
                  className="vp-input"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="voce@gmail.com"
                />
              </div>

              <div className={styles.actionsRow} style={{ justifyContent: "flex-end" }}>
                <button
                  type="button"
                  className="vp-btn vp-btn-primary"
                  onClick={() => setStep(2)}
                  id="btn-step1-next"
                >
                  <span>Avançar para identificação</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </>
          ) : null}

          {step === 2 ? (
            <>
              <div>
                <h1 className={styles.heading}>Identificar CNPJ ou convite</h1>
                <p className={styles.subtitle}>
                  Escolha o cenário de vínculo para testar o roteamento inteligente
                  pós-login do VoltePag!.
                </p>
              </div>

              <div className={styles.scenarioList} role="radiogroup" aria-label="Cenário de vínculo">
                {SCENARIOS.map((item) => {
                  const active = selectedScenario === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`${styles.scenarioCard}${
                        active ? ` ${styles.scenarioCardActive}` : ""
                      }`}
                      onClick={() => handleSelectScenario(item.id)}
                      role="radio"
                      aria-checked={active}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div className={styles.scenarioTitle}>{item.title}</div>
                        <div className={styles.scenarioDesc}>{item.desc}</div>
                      </div>
                      <span className={`${styles.scenarioRoute} mono`}>
                        {item.routeLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className={styles.actionsRow}>
                <button
                  type="button"
                  className="vp-btn vp-btn-ghost"
                  onClick={() => setStep(1)}
                >
                  <ArrowLeft size={15} />
                  <span>Voltar</span>
                </button>
                <button
                  type="button"
                  className="vp-btn vp-btn-primary"
                  onClick={() => setStep(3)}
                  id="btn-step2-next"
                >
                  <span>Revisar escopo</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </>
          ) : null}

          {step === 3 ? (
            <>
              <div>
                <h1 className={styles.heading}>Confirmar escopo de acesso</h1>
                <p className={styles.subtitle}>
                  Verifique os dados da sessão antes de entrar. O redirecionamento ocorre
                  automaticamente conforme o papel e a quantidade de CNPJs.
                </p>
              </div>

              <div className={styles.scopeSummary}>
                <div className={styles.scopeRow}>
                  <span className={styles.scopeKey}>E-mail autenticado</span>
                  <span className={styles.scopeVal}>{email}</span>
                </div>
                <div className={styles.scopeRow}>
                  <span className={styles.scopeKey}>Papel ativo</span>
                  <span className={styles.scopeVal}>{currentMeta.roleLabel}</span>
                </div>
                <div className={styles.scopeRow}>
                  <span className={styles.scopeKey}>Escopo liberado</span>
                  <span className={styles.scopeVal}>{currentMeta.scopeLabel}</span>
                </div>
                <div className={styles.scopeRow}>
                  <span className={styles.scopeKey}>Roteamento inteligente</span>
                  <span className={`${styles.scopeVal} mono`} style={{ color: "var(--vp-green-700)" }}>
                    {currentMeta.targetPath}
                  </span>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: "0.82rem",
                  color: "var(--vp-ink-500)",
                }}
              >
                <ShieldCheck size={16} color="var(--vp-green-600)" />
                <span>
                  Camada financeira e operacional do ecossistema Volte (sem dados reais de
                  clientes).
                </span>
              </div>

              <div className={styles.actionsRow}>
                <button
                  type="button"
                  className="vp-btn vp-btn-ghost"
                  onClick={() => setStep(2)}
                >
                  <ArrowLeft size={15} />
                  <span>Ajustar cenário</span>
                </button>
                <button
                  type="button"
                  className="vp-btn vp-btn-primary"
                  onClick={handleConfirmEnter}
                  id="btn-confirmar-entrada"
                >
                  <span>Entrar agora</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </>
          ) : null}

          <div className={styles.demoShortcuts}>
            <span className={styles.demoLabel}>
              Atalhos rápidos de demonstração (1 clique):
            </span>
            <div className={styles.demoButtons}>
              <button
                type="button"
                className="vp-btn vp-btn-secondary vp-btn-sm"
                onClick={() => handleQuickDemo("owner_multi")}
                id="demo-owner-multi"
              >
                Demo Dono Multi-CNPJ
              </button>
              <button
                type="button"
                className="vp-btn vp-btn-secondary vp-btn-sm"
                onClick={() => handleQuickDemo("manager")}
                id="demo-manager"
              >
                Demo Gerente
              </button>
              <button
                type="button"
                className="vp-btn vp-btn-secondary vp-btn-sm"
                onClick={() => handleQuickDemo("accountant")}
                id="demo-accountant"
              >
                Demo Contabilidade
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default function EntrarPage() {
  return (
    <Suspense
      fallback={
        <div className={styles.page}>
          <main className={styles.main}>Carregando acesso...</main>
        </div>
      }
    >
      <EntrarContent />
    </Suspense>
  );
}
