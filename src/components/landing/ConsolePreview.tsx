"use client";

import React, { useState } from "react";
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Link2,
  Monitor,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { StatusBadge } from "@/components/shell/StatusBadge";
import { VoltePagLogo } from "@/components/brand/VoltePagLogo";
import styles from "./ConsolePreview.module.css";

type PreviewTab = "multi" | "conexoes" | "licenciado";
type DeviceMode = "desktop" | "mobile";

export function ConsolePreview() {
  const [tab, setTab] = useState<PreviewTab>("multi");
  const [device, setDevice] = useState<DeviceMode>("desktop");

  return (
    <div className={styles.wrapper} id="preview-console">
      <div className={styles.toolbar}>
        <div className={styles.tabGroup} role="tablist" aria-label="Visualizações do console">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "multi"}
            className={`${styles.tab}${tab === "multi" ? ` ${styles.tabActive}` : ""}`}
            onClick={() => setTab("multi")}
          >
            Multi-CNPJ
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "conexoes"}
            className={`${styles.tab}${tab === "conexoes" ? ` ${styles.tabActive}` : ""}`}
            onClick={() => setTab("conexoes")}
          >
            Conexões
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "licenciado"}
            className={`${styles.tab}${tab === "licenciado" ? ` ${styles.tabActive}` : ""}`}
            onClick={() => setTab("licenciado")}
          >
            Licenciado
          </button>
        </div>

        <div className={styles.deviceToggle} role="group" aria-label="Alternar formato de tela">
          <button
            type="button"
            className={`${styles.deviceBtn}${device === "desktop" ? ` ${styles.deviceBtnActive}` : ""}`}
            onClick={() => setDevice("desktop")}
            aria-pressed={device === "desktop"}
          >
            <Monitor size={14} />
            <span>Desktop</span>
          </button>
          <button
            type="button"
            className={`${styles.deviceBtn}${device === "mobile" ? ` ${styles.deviceBtnActive}` : ""}`}
            onClick={() => setDevice("mobile")}
            aria-pressed={device === "mobile"}
          >
            <Smartphone size={14} />
            <span>Mobile</span>
          </button>
        </div>
      </div>

      <div className={styles.stage}>
        <div className={device === "mobile" ? styles.mobileFrame : styles.desktopFrame}>
          <div className={styles.frameHeader}>
            <VoltePagLogo size="sm" />
            <span className={styles.frameContext}>
              {tab === "licenciado" ? (
                <>
                  <Briefcase size={13} color="#82621F" />
                  Carteira Licenciado
                </>
              ) : (
                <>
                  <Building2 size={13} color="var(--vp-green-700)" />
                  Minha Rede · 3 CNPJs
                </>
              )}
            </span>
          </div>

          <div className={styles.frameBody}>
            {tab === "multi" ? (
              <>
                <div className={styles.kpiGrid}>
                  <div className={styles.kpiTile}>
                    <span className={styles.kpiLabel}>Unidades sincronizadas</span>
                    <span className={`${styles.kpiValue} tabular-nums`}>3 CNPJs</span>
                    <span className={styles.kpiNote}>Matriz + 2 filiais</span>
                  </div>
                  <div className={styles.kpiTile}>
                    <span className={styles.kpiLabel}>Conciliação TEF média</span>
                    <span className={`${styles.kpiValue} tabular-nums`}>98,7%</span>
                    <span className={styles.kpiNote}>Lotes conferidos</span>
                  </div>
                  <div className={styles.kpiTile}>
                    <span className={styles.kpiLabel}>Gerentes ativos</span>
                    <span className={`${styles.kpiValue} tabular-nums`}>3 acessos</span>
                    <span className={styles.kpiNote}>Escopo por unidade</span>
                  </div>
                </div>

                <div className={styles.listBlock}>
                  <div className={styles.listRow}>
                    <div>
                      <div className={styles.rowPrimary}>Brisa Urbana — Matriz Jardins</div>
                      <div className={`${styles.rowMeta} tabular-nums`}>
                        41.829.304/0001-12 · ô!fluxo + volte!sempre
                      </div>
                    </div>
                    <StatusBadge tone="positive">Conciliado</StatusBadge>
                  </div>
                  <div className={styles.listRow}>
                    <div>
                      <div className={styles.rowPrimary}>Brisa Urbana — Unidade Moema</div>
                      <div className={`${styles.rowMeta} tabular-nums`}>
                        41.829.304/0002-01 · volte!sempre + TEF
                      </div>
                    </div>
                    <StatusBadge tone="warning">2 pendências</StatusBadge>
                  </div>
                  <div className={styles.listRow}>
                    <div>
                      <div className={styles.rowPrimary}>Brisa Urbana — Quiosque Pinheiros</div>
                      <div className={`${styles.rowMeta} tabular-nums`}>
                        41.829.304/0003-84 · ô!fluxo + TEF
                      </div>
                    </div>
                    <StatusBadge tone="info">Sincronizado</StatusBadge>
                  </div>
                </div>
              </>
            ) : null}

            {tab === "conexoes" ? (
              <>
                <div className={styles.listBlock}>
                  <div className={styles.listRow}>
                    <div>
                      <div className={styles.rowPrimary}>
                        <Link2
                          size={14}
                          style={{ display: "inline", verticalAlign: "-2px", marginRight: 6 }}
                        />
                        ô!fluxo
                      </div>
                      <div className={styles.rowMeta}>
                        Titularidade validada pelo Gmail do dono
                      </div>
                    </div>
                    <StatusBadge tone="positive">Conectado</StatusBadge>
                  </div>
                  <div className={styles.listRow}>
                    <div>
                      <div className={styles.rowPrimary}>
                        <Link2
                          size={14}
                          style={{ display: "inline", verticalAlign: "-2px", marginRight: 6 }}
                        />
                        volte!sempre
                      </div>
                      <div className={styles.rowMeta}>
                        Pronto para vincular lojas de varejo e estoque
                      </div>
                    </div>
                    <StatusBadge tone="info">Disponível</StatusBadge>
                  </div>
                  <div className={styles.listRow}>
                    <div>
                      <div className={styles.rowPrimary}>
                        <ShieldCheck
                          size={14}
                          style={{ display: "inline", verticalAlign: "-2px", marginRight: 6 }}
                        />
                        Camada de segurança de vínculo
                      </div>
                      <div className={styles.rowMeta}>
                        Divergência de e-mail bloqueia importação automática
                      </div>
                    </div>
                    <StatusBadge tone="neutral">Ativa</StatusBadge>
                  </div>
                </div>
              </>
            ) : null}

            {tab === "licenciado" ? (
              <>
                <div className={styles.kpiGrid}>
                  <div className={styles.kpiTile}>
                    <span className={styles.kpiLabel}>Lojas na carteira</span>
                    <span className={`${styles.kpiValue} tabular-nums`}>6 unidades</span>
                    <span className={styles.kpiNote}>Privacidade preservada</span>
                  </div>
                  <div className={styles.kpiTile}>
                    <span className={styles.kpiLabel}>Recorrência padrão</span>
                    <span className={`${styles.kpiValue} tabular-nums`}>18% – 20%</span>
                    <span className={styles.kpiNote}>Split automatizado</span>
                  </div>
                  <div className={styles.kpiTile}>
                    <span className={styles.kpiLabel}>Repasses do ciclo</span>
                    <span className={`${styles.kpiValue} tabular-nums`}>Em split</span>
                    <span className={styles.kpiNote}>CSV e impressão A4</span>
                  </div>
                </div>

                <div className={styles.kpiTile}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <span className={styles.rowPrimary}>Composição visual do split da fatura</span>
                    <StatusBadge tone="info">Em split</StatusBadge>
                  </div>
                  <div className={styles.splitBar} aria-hidden="true">
                    <span className={styles.splitSetup} />
                    <span className={styles.splitRecurrence} />
                    <span className={styles.splitVolte} />
                  </div>
                  <div className={styles.legendRow}>
                    <span className={styles.legendItem}>
                      <span
                        className={styles.legendSwatch}
                        style={{ backgroundColor: "var(--vp-green-500)" }}
                      />
                      Setup / implantação
                    </span>
                    <span className={styles.legendItem}>
                      <span
                        className={styles.legendSwatch}
                        style={{ backgroundColor: "var(--volte-gold)" }}
                      />
                      Recorrência %
                    </span>
                    <span className={styles.legendItem}>
                      <span
                        className={styles.legendSwatch}
                        style={{ backgroundColor: "var(--volte-moss)" }}
                      />
                      Operacional / Volte
                    </span>
                  </div>
                </div>
              </>
            ) : null}

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: "0.75rem",
                color: "var(--vp-ink-500)",
              }}
            >
              <CheckCircle2 size={14} color="var(--vp-green-500)" />
              <span>Dados ilustrativos de empresas fictícias — sem exposição de caixa privado.</span>
            </div>
          </div>

          {device === "mobile" ? (
            <div className={styles.mobileNavHint} aria-hidden="true">
              <span className={tab === "multi" ? styles.mobileNavActive : ""}>Início</span>
              <span className={tab === "conexoes" ? styles.mobileNavActive : ""}>Conexões</span>
              <span>Equipe</span>
              <span className={tab === "licenciado" ? styles.mobileNavActive : ""}>Carteira</span>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
