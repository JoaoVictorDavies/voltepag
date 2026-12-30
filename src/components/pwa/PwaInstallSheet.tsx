"use client";

import React, { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { PlusSquare, Share, Smartphone, X } from "lucide-react";
import styles from "./PwaInstall.module.css";

interface PwaInstallSheetProps {
  open: boolean;
  isIOS: boolean;
  onClose: () => void;
}

function subscribeNothing() {
  return () => undefined;
}

export function PwaInstallSheet({ open, isIOS, onClose }: PwaInstallSheetProps) {
  const isClient = useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false
  );

  if (!open || !isClient) return null;

  return createPortal(
    <div
      className="vp-modal-backdrop no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-guide-title"
      onClick={onClose}
    >
      <div
        className="vp-modal-dialog"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.sheetHeader}>
          <div className={styles.sheetTitleGroup}>
            <div className={styles.appIconPreview} aria-hidden="true">
              VP!
            </div>
            <div>
              <h2 id="pwa-guide-title" className={styles.sheetTitle}>
                Instalar VoltePag! na tela inicial
              </h2>
              <p className={styles.sheetSubtitle}>
                {isIOS
                  ? "Guia rápido em 2 passos para iOS / Safari"
                  : "Acesso rápido em tela cheia no celular ou computador"}
              </p>
            </div>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Fechar guia de instalação"
          >
            <X size={18} />
          </button>
        </div>

        <div className={styles.steps}>
          <div className={styles.stepCard}>
            <span className={styles.stepNum}>1</span>
            <div className={styles.stepContent}>
              <h3 className={styles.stepHeading}>
                <Share size={15} />
                {isIOS
                  ? "Tocar em Compartilhar"
                  : "Abrir o menu de instalação do navegador"}
              </h3>
              <p className={styles.stepDesc}>
                {isIOS
                  ? "No Safari do iPhone ou iPad, toque no ícone de Compartilhar na barra inferior."
                  : "No Android (Chrome/Edge), toque no ícone de instalação na barra de endereço ou no menu ⋮."}
              </p>
            </div>
          </div>

          <div className={styles.stepCard}>
            <span className={styles.stepNum}>2</span>
            <div className={styles.stepContent}>
              <h3 className={styles.stepHeading}>
                <PlusSquare size={15} />
                {isIOS
                  ? "Adicionar à Tela de Início"
                  : "Confirmar instalação do VoltePag!"}
              </h3>
              <p className={styles.stepDesc}>
                {isIOS
                  ? "Role as opções do menu, escolha “Adicionar à Tela de Início” e toque em “Adicionar”."
                  : "Escolha “Instalar app” ou “Adicionar à tela inicial” para abrir o VoltePag! como aplicativo."}
              </p>
            </div>
          </div>
        </div>

        <div className={styles.noteBox}>
          <Smartphone
            size={14}
            style={{ display: "inline", verticalAlign: "-2px", marginRight: 6 }}
          />
          O VoltePag! usa o mesmo shell responsivo em modo aplicativo (standalone),
          sem ocupar memória extra no aparelho.
        </div>

        <div className={styles.footerActions}>
          <button type="button" className="vp-btn vp-btn-primary" onClick={onClose}>
            Entendi
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
