"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Briefcase,
  Building2,
  Check,
  ChevronDown,
  Lock,
  LogOut,
  Store,
} from "lucide-react";
import { useVoltePag } from "@/context/VoltePagContext";
import {
  LICENSEE_PROFILE,
  MOCK_UNITS,
  OWNER_PROFILE,
  OwnerContextId,
} from "@/data/mockData";
import styles from "./ContextSwitcher.module.css";

export function ContextSwitcher() {
  const { session, activeUnit, switchContext } = useVoltePag();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const isManagerLocked = session.role === "manager";
  const isLicenseeContext =
    session.contextId === "licensee" || session.role === "licensee";

  const currentLabel = isLicenseeContext
    ? "Carteira Licenciado"
    : activeUnit
      ? activeUnit.shortName
      : "Minha Rede (Multi-CNPJ)";

  const currentSublabel = isLicenseeContext
    ? LICENSEE_PROFILE.portfolioName
    : activeUnit
      ? activeUnit.cnpj
      : `${OWNER_PROFILE.networkName} · ${MOCK_UNITS.length} CNPJs`;

  const handleSelect = (contextId: OwnerContextId) => {
    switchContext(contextId);
    setOpen(false);
    if (contextId === "licensee") {
      router.push("/app/licenciado");
      return;
    }
    if (pathname.startsWith("/app/licenciado")) {
      router.push("/app");
    }
  };

  if (isManagerLocked) {
    return (
      <div className={styles.wrapper}>
        <div
          className={`${styles.trigger} ${styles.triggerLocked}`}
          title="Acesso de gerente restrito à unidade convidada"
        >
          <span className={styles.iconTile}>
            <Store size={16} />
          </span>
          <span className={styles.meta}>
            <span className={styles.label}>
              {activeUnit ? activeUnit.shortName : "Unidade Moema"}
            </span>
            <span className={`${styles.sublabel} tabular-nums`}>
              {activeUnit ? activeUnit.cnpj : "41.829.304/0002-01"} · Gerente
            </span>
          </span>
          <Lock size={14} className={styles.chevron} aria-hidden="true" />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrapper} ref={containerRef}>
      <button
        type="button"
        className={styles.trigger}
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        id="context-switcher-trigger"
      >
        <span
          className={`${styles.iconTile}${
            isLicenseeContext ? ` ${styles.iconTileLicensee}` : ""
          }`}
        >
          {isLicenseeContext ? (
            <Briefcase size={16} />
          ) : activeUnit ? (
            <Store size={16} />
          ) : (
            <Building2 size={16} />
          )}
        </span>
        <span className={styles.meta}>
          <span className={styles.label}>{currentLabel}</span>
          <span className={`${styles.sublabel} tabular-nums`}>
            {currentSublabel}
          </span>
        </span>
        <ChevronDown size={15} className={styles.chevron} aria-hidden="true" />
      </button>

      {open ? (
        <div
          className={styles.dropdown}
          role="listbox"
          aria-label="Selecionar contexto de conta"
        >
          <div className={styles.sectionTitle}>Visão empresarial</div>
          <button
            type="button"
            className={`${styles.option}${
              session.contextId === "network" && !isLicenseeContext
                ? ` ${styles.optionActive}`
                : ""
            }`}
            onClick={() => handleSelect("network")}
            role="option"
            aria-selected={session.contextId === "network" && !isLicenseeContext}
          >
            <span className={styles.iconTile}>
              <Building2 size={15} />
            </span>
            <span className={styles.optionText}>
              <span className={styles.optionName}>Minha Rede (Multi-CNPJ)</span>
              <span className={styles.optionMeta}>
                Visão consolidada de todas as unidades
              </span>
            </span>
            {session.contextId === "network" && !isLicenseeContext ? (
              <Check size={16} color="var(--vp-green-600)" />
            ) : null}
          </button>

          <div className={styles.sectionTitle}>Unidades por CNPJ</div>
          {MOCK_UNITS.map((unit) => {
            const selected = session.contextId === unit.id && !isLicenseeContext;
            return (
              <button
                key={unit.id}
                type="button"
                className={`${styles.option}${selected ? ` ${styles.optionActive}` : ""}`}
                onClick={() => handleSelect(unit.id)}
                role="option"
                aria-selected={selected}
              >
                <span className={styles.iconTile}>
                  <Store size={15} />
                </span>
                <span className={styles.optionText}>
                  <span className={styles.optionName}>{unit.shortName}</span>
                  <span className={`${styles.optionMeta} tabular-nums`}>
                    {unit.cnpj}
                  </span>
                </span>
                {selected ? (
                  <Check size={16} color="var(--vp-green-600)" />
                ) : null}
              </button>
            );
          })}

          <div className={styles.divider} />
          <div className={styles.sectionTitle}>Parceria comercial</div>
          <button
            type="button"
            className={`${styles.option}${isLicenseeContext ? ` ${styles.optionActive}` : ""}`}
            onClick={() => handleSelect("licensee")}
            role="option"
            aria-selected={isLicenseeContext}
          >
            <span className={`${styles.iconTile} ${styles.iconTileLicensee}`}>
              <Briefcase size={15} />
            </span>
            <span className={styles.optionText}>
              <span className={styles.optionName}>Carteira Licenciado</span>
              <span className={styles.optionMeta}>
                Split, recorrência (%) e relatórios
              </span>
            </span>
            {isLicenseeContext ? (
              <Check size={16} color="var(--vp-green-600)" />
            ) : null}
          </button>

          <div className={styles.divider} />
          <Link
            href="/entrar"
            className={styles.footerLink}
            onClick={() => setOpen(false)}
          >
            <LogOut size={15} />
            <span>Trocar perfil de acesso / Sair</span>
          </Link>
        </div>
      ) : null}
    </div>
  );
}
