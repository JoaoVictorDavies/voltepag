import Link from "next/link";
import {
  ArrowRight,
  Layers,
  Link2,
  ShieldCheck,
  Store,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import { PoweredByVolteBadge, VoltePagLogo } from "@/components/brand/VoltePagLogo";
import { PwaInstallButton } from "@/components/pwa/PwaInstallButton";
import { ConsolePreview } from "@/components/landing/ConsolePreview";
import styles from "./page.module.css";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  openGraph: {
    url: "https://voltepag.com.br/",
  },
};

export default function LandingPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.brandGroup}>
            <Link href="/" aria-label="VoltePag! início">
              <VoltePagLogo size="md" />
            </Link>
            <PoweredByVolteBadge className={styles.headerBadge} />
          </div>

          <nav className={styles.navLinks} aria-label="Navegação institucional">
            <a href="#preview-console">Console</a>
            <a href="#ecossistema">Ecossistema</a>
            <a href="#perfis">Perfis</a>
          </nav>

          <div className={styles.headerActions}>
            <span className={styles.headerPwaDesktop}>
              <PwaInstallButton variant="compact" label="Instalar PWA" />
            </span>
            <Link href="/entrar" className="vp-btn vp-btn-primary vp-btn-sm">
              Entrar
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className={styles.hero}>
          <div className={styles.heroInner}>
            <div className={styles.heroCopy}>
              <VoltePagLogo size="xl" />
              <h1 className={styles.heroTitle}>
                Controle multi-CNPJ, equipe e carteiras de licenciados em um só lugar.
              </h1>
              <p className={styles.heroSubtitle}>
                A camada financeira, de controle operacional e de carteiras do ecossistema{" "}
                <strong>Volte</strong>. Conecte suas unidades no{" "}
                <strong>ô!fluxo</strong> e no <strong>volte!sempre</strong>, convide
                gerentes por CNPJ e acompanhe repasses de licenciados com privacidade
                entre contas.
              </p>

              <div className={styles.heroCtas}>
                <Link href="/entrar" className="vp-btn vp-btn-primary vp-btn-lg">
                  <span>Acessar o VoltePag!</span>
                  <ArrowRight size={17} />
                </Link>
                <a href="#ecossistema" className="vp-btn vp-btn-secondary vp-btn-lg">
                  Conhecer integrações
                </a>
              </div>

              <p className={styles.heroNote}>
                <ShieldCheck size={15} color="var(--vp-green-700)" />
                <span>
                  Acesso com titularidade verificada pelo Gmail do dono · Não somos banco.
                </span>
              </p>
            </div>

            <ConsolePreview />
          </div>
        </section>

        <section className={styles.section} id="ecossistema">
          <div className={styles.sectionHead}>
            <p className={styles.sectionKicker}>Ecossistema conectado</p>
            <h2 className={styles.sectionTitle}>
              Feito para operar junto com os sistemas Volte que sua rede já usa
            </h2>
            <p className={styles.sectionDesc}>
              Sem redigitar cadastros: o VoltePag! identifica as unidades autorizadas a
              partir do e-mail do titular e organiza a camada financeira e operacional por
              CNPJ.
            </p>
          </div>

          <div className={styles.ecosystemGrid}>
            <article className={styles.ecoCard}>
              <span className={styles.ecoIcon}>
                <Layers size={20} />
              </span>
              <h3 className={styles.ecoTitle}>ô!fluxo</h3>
              <p className={styles.ecoText}>
                Conecta restaurantes, cafeterias e operações de food service com leitura
                de unidades, fechamentos diários e status operacional.
              </p>
            </article>

            <article className={styles.ecoCard}>
              <span className={styles.ecoIcon}>
                <Store size={20} />
              </span>
              <h3 className={styles.ecoTitle}>volte!sempre</h3>
              <p className={styles.ecoText}>
                Integra lojas de varejo, PDV e frente de caixa multi-unidade mantendo a
                visão consolidada da matriz e de cada filial.
              </p>
            </article>

            <article className={styles.ecoCard}>
              <span className={styles.ecoIcon}>
                <Link2 size={20} />
              </span>
              <h3 className={styles.ecoTitle}>Multiadquirentes &amp; TEF</h3>
              <p className={styles.ecoText}>
                Centraliza a conferência de lotes, conciliação por unidade e visão clara
                de pendências em um painel limpo para celular e desktop.
              </p>
            </article>
          </div>
        </section>

        <section className={styles.bandSubtle} id="perfis">
          <div className={styles.section}>
            <div className={styles.sectionHead}>
              <p className={styles.sectionKicker}>Escopo sob medida por papel</p>
              <h2 className={styles.sectionTitle}>
                Cada pessoa enxerga exatamente o que precisa
              </h2>
              <p className={styles.sectionDesc}>
                Troque de contexto como em um aplicativo financeiro moderno — com limites
                claros entre Dono, Gerente de unidade e Licenciado.
              </p>
            </div>

            <div className={styles.rolesGrid}>
              <article className={styles.roleCard}>
                <div>
                  <span className={styles.ecoIcon} style={{ marginBottom: 14 }}>
                    <ShieldCheck size={20} />
                  </span>
                  <h3 className={styles.roleTitle}>Dono Multi-CNPJ</h3>
                  <p className={styles.roleDesc}>
                    Visão consolidada da rede, conexões com ô!fluxo e volte!sempre via
                    verificação de titularidade, gestão de assinaturas e convites de
                    gerentes.
                  </p>
                </div>
                <Link href="/entrar?demo=owner_multi" className={styles.roleAction}>
                  <span>Testar visão do Dono</span>
                  <ArrowRight size={15} />
                </Link>
              </article>

              <article className={styles.roleCard}>
                <div>
                  <span className={styles.ecoIcon} style={{ marginBottom: 14 }}>
                    <Users size={20} />
                  </span>
                  <h3 className={styles.roleTitle}>Gerente da Unidade</h3>
                  <p className={styles.roleDesc}>
                    Acesso convidado diretamente pelo VoltePag! e restrito ao CNPJ da
                    unidade designada, sem visibilidade de outras lojas ou assinaturas.
                  </p>
                </div>
                <Link href="/entrar?demo=manager" className={styles.roleAction}>
                  <span>Testar visão do Gerente</span>
                  <ArrowRight size={15} />
                </Link>
              </article>

              <article className={styles.roleCard}>
                <div>
                  <span className={styles.ecoIcon} style={{ marginBottom: 14 }}>
                    <Layers size={20} />
                  </span>
                  <h3 className={styles.roleTitle}>Licenciado</h3>
                  <p className={styles.roleDesc}>
                    Carteira de lojas com status, módulos ativos, vencimento de faturas,
                    detalhe de split, extrato de comissões e exportação CSV/PDF — sem
                    acesso ao caixa privado da loja.
                  </p>
                </div>
                <Link href="/entrar?demo=licensee" className={styles.roleAction}>
                  <span>Testar área do Licenciado</span>
                  <ArrowRight size={15} />
                </Link>
              </article>
            </div>
          </div>
        </section>

        <section className={styles.section} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <PwaInstallButton variant="card" />

          <div className={styles.complianceCard}>
            <ShieldCheck size={20} color="var(--volte-moss)" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <h3 className={styles.complianceTitle}>
                Transparência e conformidade do ecossistema Volte
              </h3>
              <p className={styles.complianceText}>
                O VoltePag! atua exclusivamente como camada financeira, de controle
                operacional e de gestão de carteiras integrada aos sistemas Volte. Não é
                um banco e não realiza intermediação bancária tradicional. Condições
                comerciais e módulos são apresentados diretamente no contrato de cada
                operação.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <VoltePagLogo size="sm" />
              <PoweredByVolteBadge />
            </div>
            <p className={styles.footerCopy}>
              voltepag.com.br · Braço financeiro e de controle do ecossistema Volte
              (usevolte.com.br). Demonstração interativa com dados fictícios.
            </p>
          </div>

          <div className={styles.footerLinks}>
            <Link href="/entrar">Entrar no console</Link>
            <Link href="/entrar?demo=owner_multi">Demo Dono</Link>
            <Link href="/entrar?demo=manager">Demo Gerente</Link>
            <Link href="/entrar?demo=licensee">Demo Licenciado</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
