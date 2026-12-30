"use client";

import React from "react";
import { Check, Download, Smartphone } from "lucide-react";
import { usePwaInstall } from "@/hooks/usePwaInstall";
import { PwaInstallSheet } from "./PwaInstallSheet";
import styles from "./PwaInstall.module.css";

interface PwaInstallButtonProps {
  variant?: "button" | "card" | "compact";
  label?: string;
}

export function PwaInstallButton({
  variant = "button",
  label,
}: PwaInstallButtonProps) {
  const {
    canPromptNative,
    isStandalone,
    isIOS,
    isGuideOpen,
    triggerInstall,
    closeGuide,
  } = usePwaInstall();

  const resolvedLabel =
    label ??
    (isStandalone
      ? "App instalado"
      : canPromptNative
        ? "Instalar VoltePag! na tela inicial"
        : "Instalar PWA");

  if (variant === "card") {
    return (
      <>
        <div className={styles.installBannerCard}>
          <div className={styles.installBannerMeta}>
            <div className={styles.appIconPreview} aria-hidden="true">
              VP!
            </div>
            <div>
              <h3 className={styles.installBannerTitle}>
                {isStandalone
                  ? "VoltePag! já está instalado neste aparelho"
                  : "Instalar VoltePag! na tela inicial"}
              </h3>
              <p className={styles.installBannerDesc}>
                {isStandalone
                  ? "Acesso rápido em tela cheia habilitado."
                  : canPromptNative
                    ? "Clique para instalar diretamente pelo seu navegador."
                    : isIOS
                      ? "Compatível com iPhone e iPad via Safari em 2 passos."
                      : "Leve o console multi-CNPJ e a carteira de licenciados como aplicativo."}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="vp-btn vp-btn-secondary"
            disabled={isStandalone}
            onClick={() => {
              void triggerInstall();
            }}
            id="btn-instalar-pwa-card"
          >
            {isStandalone ? <Check size={16} /> : <Smartphone size={16} />}
            {isStandalone ? "Instalado" : "Instalar VoltePag!"}
          </button>
        </div>
        <PwaInstallSheet open={isGuideOpen} isIOS={isIOS} onClose={closeGuide} />
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        className={`vp-btn vp-btn-secondary${variant === "compact" ? " vp-btn-sm" : ""}`}
        disabled={isStandalone}
        onClick={() => {
          void triggerInstall();
        }}
        id={variant === "compact" ? "btn-instalar-pwa-header" : "btn-instalar-pwa"}
      >
        {isStandalone ? <Check size={15} /> : <Download size={15} />}
        <span>{resolvedLabel}</span>
      </button>
      <PwaInstallSheet open={isGuideOpen} isIOS={isIOS} onClose={closeGuide} />
    </>
  );
}
