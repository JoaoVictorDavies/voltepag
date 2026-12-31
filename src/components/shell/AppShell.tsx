"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  ArrowLeftRight,
  BarChart3,
  Briefcase,
  Calculator,
  CreditCard,
  LayoutDashboard,
  Link2,
  ListChecks,
  LogOut,
  Users,
} from "lucide-react";
import { useVoltePag } from "@/context/VoltePagContext";
import { PoweredByVolteBadge, VoltePagLogo } from "@/components/brand/VoltePagLogo";
import { ContextSwitcher } from "./ContextSwitcher";
import styles from "./AppShell.module.css";

interface NavItem {
  key: string;
  label: string;
  shortLabel: string;
  href: string;
  icon: React.ReactNode;
  match: (pathname: string, aba: string | null) => boolean;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "V";
  const last = parts[parts.length - 1]?.[0] ?? "P";
  return `${first}${last}`.toUpperCase();
}

function AppShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentAba = searchParams.get("aba");
  const { session } = useVoltePag();

  const isLicenseeView =
    session.contextId === "licensee" || session.role === "licensee";
  const isManagerView = session.role === "manager";
  const isAccountantView = session.role === "accountant";

  const navItems: NavItem[] = isLicenseeView
    ? [
        {
          key: "lic-overview",
          label: "Visão Geral",
          shortLabel: "Resumo",
          href: "/app/licenciado?aba=visao-geral",
          icon: <LayoutDashboard size={18} />,
          match: (p, aba) =>
            p.startsWith("/app/licenciado") &&
            (!aba || aba === "visao-geral"),
        },
        {
          key: "lic-portfolio",
          label: "Carteira & Faturas",
          shortLabel: "Carteira",
          href: "/app/licenciado?aba=carteira",
          icon: <Briefcase size={18} />,
          match: (p, aba) =>
            p.startsWith("/app/licenciado") && aba === "carteira",
        },
        {
          key: "lic-commissions",
          label: "Extrato de Comissões",
          shortLabel: "Extrato",
          href: "/app/licenciado?aba=extrato",
          icon: <ArrowLeftRight size={18} />,
          match: (p, aba) =>
            p.startsWith("/app/licenciado") && aba === "extrato",
        },
        {
          key: "lic-reports",
          label: "Relatórios",
          shortLabel: "Relatórios",
          href: "/app/licenciado?aba=relatorios",
          icon: <BarChart3 size={18} />,
          match: (p, aba) =>
            p.startsWith("/app/licenciado") && aba === "relatorios",
        },
      ]
    : isManagerView
      ? [
          {
            key: "mgr-unit",
            label: "Unidade",
            shortLabel: "Unidade",
            href: "/app",
            icon: <ListChecks size={18} />,
            match: (p) => p === "/app",
          },
        ]
      : isAccountantView
        ? [
            {
              key: "accounting-home",
              label: "CNPJs e equipe",
              shortLabel: "Contábil",
              href: "/app/contabilidade",
              icon: <Calculator size={18} />,
              match: (p) => p.startsWith("/app/contabilidade"),
            },
          ]
      : [
          {
            key: "own-home",
            label: "Início",
            shortLabel: "Início",
            href: "/app",
            icon: <LayoutDashboard size={18} />,
            match: (p) => p === "/app",
          },
          {
            key: "own-connections",
            label: "Conexões",
            shortLabel: "Conexões",
            href: "/app/conexoes",
            icon: <Link2 size={18} />,
            match: (p) => p.startsWith("/app/conexoes"),
          },
          {
            key: "own-team",
            label: "Equipe",
            shortLabel: "Equipe",
            href: "/app/equipe",
            icon: <Users size={18} />,
            match: (p) => p.startsWith("/app/equipe"),
          },
          {
            key: "own-subscriptions",
            label: "Assinaturas",
            shortLabel: "Assinat.",
            href: "/app/assinaturas",
            icon: <CreditCard size={18} />,
            match: (p) => p.startsWith("/app/assinaturas"),
          },
        ];

  const roleLabel = isLicenseeView
    ? "Papel: Licenciado"
    : isManagerView
      ? "Papel: Gerente"
      : isAccountantView
        ? "Papel: Contabilidade"
        : "Papel: Dono";

  const sectionLabel = isLicenseeView
    ? "Carteira do Licenciado"
    : isManagerView
      ? "Operação da Unidade"
      : isAccountantView
        ? "Escritório contábil"
        : "Console do Dono";

  return (
    <div className={styles.shell}>
      <aside className={`${styles.sidebar} no-print`} aria-label="Navegação principal">
        <div className={styles.sidebarBrand}>
          <Link href="/">
            <VoltePagLogo size="md" />
          </Link>
          <PoweredByVolteBadge />
        </div>

        <div className={styles.sidebarSectionLabel}>{sectionLabel}</div>
        <nav className={styles.sidebarNav}>
          {navItems.map((item) => {
            const active = item.match(pathname, currentAba);
            return (
              <Link
                key={item.key}
                href={item.href}
                className={`${styles.sidebarLink}${
                  active ? ` ${styles.sidebarLinkActive}` : ""
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className={styles.sidebarFooter}>
          <Link href="/entrar" className={styles.sidebarLink}>
            <LogOut size={17} />
            <span>Trocar perfil / Sair</span>
          </Link>
          <p className={styles.complianceNote}>
            Camada financeira e de controle operacional do ecossistema Volte.
            Não é uma instituição bancária.
          </p>
        </div>
      </aside>

      <div className={styles.mainColumn}>
        <header className={`${styles.topbar} no-print`}>
          <div className={styles.topbarLeft}>
            <Link href="/" className={styles.mobileBrand} aria-label="Ir para início">
              <VoltePagLogo size="sm" />
            </Link>
            <ContextSwitcher />
          </div>

          <div className={styles.topbarRight}>
            <span className={styles.rolePill}>{roleLabel}</span>
            <div className={styles.userChip} title={session.email}>
              <span className={styles.avatar}>{getInitials(session.name)}</span>
              <span className={styles.userName}>{session.name.split(" ")[0]}</span>
            </div>
          </div>
        </header>

        <main className={styles.content}>{children}</main>

        <nav className={`${styles.bottomNav} no-print`} aria-label="Menu inferior">
          {navItems.map((item) => {
            const active = item.match(pathname, currentAba);
            return (
              <Link
                key={item.key}
                href={item.href}
                className={`${styles.bottomNavItem}${
                  active ? ` ${styles.bottomNavItemActive}` : ""
                }`}
              >
                {item.icon}
                <span>{item.shortLabel}</span>
              </Link>
            );
          })}
          {isManagerView ? (
            <Link href="/entrar" className={styles.bottomNavItem}>
              <LogOut size={18} />
              <span>Trocar</span>
            </Link>
          ) : null}
        </nav>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className={styles.shell}>{children}</div>}>
      <AppShellInner>{children}</AppShellInner>
    </Suspense>
  );
}
