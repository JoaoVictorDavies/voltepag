"use client";

import React from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { useVoltePag } from "@/context/VoltePagContext";
import { UserRole } from "@/data/mockData";

interface RoleGuardProps {
  allowedRoles: UserRole[];
  allowLicenseeContext?: boolean;
  title?: string;
  description?: string;
  children: React.ReactNode;
}

export function RoleGuard({
  allowedRoles,
  allowLicenseeContext = false,
  title = "Área restrita ao perfil autorizado",
  description = "O perfil ativo neste momento não possui permissão para visualizar ou alterar este módulo.",
  children,
}: RoleGuardProps) {
  const { session } = useVoltePag();

  const permitted =
    allowedRoles.includes(session.role) ||
    (allowLicenseeContext && session.contextId === "licensee");

  if (!permitted) {
    const fallbackHref =
      session.role === "accountant"
        ? "/app/contabilidade"
        : session.role === "licensee" || session.contextId === "licensee"
          ? "/app/licenciado"
          : "/app";

    return (
      <div
        className="vp-card"
        style={{
          maxWidth: 560,
          margin: "48px auto",
          padding: 28,
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            margin: "0 auto 14px",
            borderRadius: 14,
            backgroundColor: "var(--vp-warning-bg)",
            color: "var(--vp-warning-ink)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <ShieldAlert size={22} />
        </div>
        <h1 style={{ margin: "0 0 8px", fontSize: "1.2rem", letterSpacing: "-0.02em" }}>
          {title}
        </h1>
        <p style={{ margin: "0 0 22px", fontSize: "0.9rem", color: "var(--vp-ink-500)" }}>
          {description}
        </p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href={fallbackHref} className="vp-btn vp-btn-primary">
            Voltar ao meu painel
          </Link>
          <Link href="/entrar" className="vp-btn vp-btn-secondary">
            Trocar perfil
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
