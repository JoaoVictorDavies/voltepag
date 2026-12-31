"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  AppConnection,
  ACCOUNTANT_PROFILE,
  DemoScenario,
  EcosystemAppId,
  INITIAL_CONNECTIONS,
  INITIAL_MANAGERS,
  LICENSEE_PROFILE,
  MANAGER_PROFILE,
  MOCK_UNITS,
  ManagerStatus,
  OWNER_PROFILE,
  OwnerContextId,
  TeamManager,
  UnitCnpj,
  UserRole,
} from "@/data/mockData";

export interface SessionState {
  isAuthenticated: boolean;
  name: string;
  email: string;
  role: UserRole;
  contextId: OwnerContextId;
  scenario: DemoScenario;
  /** Quantidade de CNPJs efetivamente vinculados para o dono (0, 1 ou 3) */
  linkedUnitIds: Array<UnitCnpj["id"]>;
  /** Unidade fixa quando o papel é gerente */
  managerUnitId: UnitCnpj["id"] | null;
}

interface PersistedDemoState {
  session: SessionState;
  units: UnitCnpj[];
  connections: AppConnection[];
  managers: TeamManager[];
}

interface VoltePagContextValue {
  session: SessionState;
  availableUnits: UnitCnpj[];
  activeUnit: UnitCnpj | null;
  connections: AppConnection[];
  managers: TeamManager[];
  toastMessage: string | null;
  showToast: (msg: string) => void;
  loginWithScenario: (scenario: DemoScenario, customEmail?: string) => string;
  switchContext: (contextId: OwnerContextId) => void;
  startConnectionVerification: (
    appId: EcosystemAppId,
    options: { simulateMismatch: boolean; attemptEmail?: string }
  ) => void;
  resetConnection: (appId: EcosystemAppId) => void;
  inviteManager: (payload: {
    name: string;
    email: string;
    unitId: UnitCnpj["id"];
  }) => void;
  updateManagerStatus: (managerId: string, status: ManagerStatus) => void;
  resendManagerInvite: (managerId: string) => void;
  removeManager: (managerId: string) => void;
  toggleChecklistItem: (unitId: UnitCnpj["id"], itemId: string) => void;
  resetDemo: () => void;
}

const STORAGE_KEY = "voltepag_demo_state_v1";

const DEFAULT_SESSION: SessionState = {
  isAuthenticated: true,
  name: OWNER_PROFILE.name,
  email: OWNER_PROFILE.email,
  role: "owner",
  contextId: "network",
  scenario: "owner_multi",
  linkedUnitIds: ["unit-jardins", "unit-moema", "unit-pinheiros"],
  managerUnitId: null,
};

const SERVER_SNAPSHOT: PersistedDemoState = {
  session: DEFAULT_SESSION,
  units: MOCK_UNITS,
  connections: INITIAL_CONNECTIONS,
  managers: INITIAL_MANAGERS,
};

let clientSnapshot: PersistedDemoState | null = null;
const storeListeners = new Set<() => void>();

function emitStoreChange() {
  storeListeners.forEach((listener) => listener());
}

function readPersistedState(): PersistedDemoState {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return SERVER_SNAPSHOT;
    const parsed = JSON.parse(raw) as Partial<PersistedDemoState>;
    if (
      !parsed.session ||
      !Array.isArray(parsed.units) ||
      !Array.isArray(parsed.connections) ||
      !Array.isArray(parsed.managers)
    ) {
      return SERVER_SNAPSHOT;
    }
    return {
      session: parsed.session,
      units: parsed.units,
      connections: parsed.connections,
      managers: parsed.managers,
    };
  } catch {
    return SERVER_SNAPSHOT;
  }
}

function getClientSnapshot(): PersistedDemoState {
  if (clientSnapshot === null) {
    clientSnapshot = readPersistedState();
  }
  return clientSnapshot;
}

function getServerSnapshot(): PersistedDemoState {
  return SERVER_SNAPSHOT;
}

function subscribeStore(listener: () => void) {
  storeListeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      clientSnapshot = readPersistedState();
      listener();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }
  return () => {
    storeListeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function updateStore(
  updater: (prev: PersistedDemoState) => PersistedDemoState
) {
  const current = getClientSnapshot();
  const next = updater(current);
  clientSnapshot = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors in demo mode
    }
  }
  emitStoreChange();
}

function buildConnectionsForScenario(
  scenario: DemoScenario,
  email: string
): AppConnection[] {
  if (scenario === "owner_zero") {
    return INITIAL_CONNECTIONS.map((conn) => ({
      ...conn,
      status: "available",
      verifiedEmail: null,
      mismatchAttemptEmail: null,
      syncedUnitsCount: 0,
      lastCheckedAt: null,
    }));
  }
  if (scenario === "owner_single") {
    return INITIAL_CONNECTIONS.map((conn) =>
      conn.id === "ofluxo"
        ? {
            ...conn,
            status: "connected",
            verifiedEmail: email,
            mismatchAttemptEmail: null,
            syncedUnitsCount: 1,
            lastCheckedAt: "29/12/2026 às 14:22",
          }
        : {
            ...conn,
            status: "available",
            verifiedEmail: null,
            mismatchAttemptEmail: null,
            syncedUnitsCount: 0,
            lastCheckedAt: null,
          }
    );
  }
  return INITIAL_CONNECTIONS.map((conn) => ({
    ...conn,
    verifiedEmail: conn.status === "connected" ? email : conn.verifiedEmail,
  }));
}

function nowTimeLabel(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, "0");
  const min = String(now.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy} às ${hh}:${min}`;
}

const VoltePagContext = createContext<VoltePagContextValue | null>(null);

export function VoltePagProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(
    subscribeStore,
    getClientSnapshot,
    getServerSnapshot
  );
  const { session, units, connections, managers } = state;

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3400);
  }, []);

  const loginWithScenario = useCallback(
    (scenario: DemoScenario, customEmail?: string): string => {
      const normalizedEmail = customEmail?.trim().toLowerCase();

      if (scenario === "owner_zero") {
        const email = normalizedEmail || OWNER_PROFILE.email;
        updateStore((prev) => ({
          ...prev,
          session: {
            isAuthenticated: true,
            name: OWNER_PROFILE.name,
            email,
            role: "owner",
            contextId: "network",
            scenario,
            linkedUnitIds: [],
            managerUnitId: null,
          },
          connections: buildConnectionsForScenario(scenario, email),
        }));
        showToast("Acesso de dono sem CNPJs vinculados — direcionado para Conexões.");
        return "/app/conexoes";
      }

      if (scenario === "owner_single") {
        const email = normalizedEmail || OWNER_PROFILE.email;
        updateStore((prev) => ({
          ...prev,
          session: {
            isAuthenticated: true,
            name: OWNER_PROFILE.name,
            email,
            role: "owner",
            contextId: "unit-jardins",
            scenario,
            linkedUnitIds: ["unit-jardins"],
            managerUnitId: null,
          },
          connections: buildConnectionsForScenario(scenario, email),
        }));
        showToast("Acesso focado na unidade Matriz Jardins.");
        return "/app";
      }

      if (scenario === "owner_multi") {
        const email = normalizedEmail || OWNER_PROFILE.email;
        updateStore((prev) => ({
          ...prev,
          session: {
            isAuthenticated: true,
            name: OWNER_PROFILE.name,
            email,
            role: "owner",
            contextId: "network",
            scenario,
            linkedUnitIds: ["unit-jardins", "unit-moema", "unit-pinheiros"],
            managerUnitId: null,
          },
          connections: buildConnectionsForScenario(scenario, email),
        }));
        showToast("Visão consolidada da Rede Brisa Urbana carregada.");
        return "/app";
      }

      if (scenario === "manager") {
        const email = normalizedEmail || MANAGER_PROFILE.email;
        updateStore((prev) => ({
          ...prev,
          session: {
            isAuthenticated: true,
            name: MANAGER_PROFILE.name,
            email,
            role: "manager",
            contextId: MANAGER_PROFILE.assignedUnitId,
            scenario,
            linkedUnitIds: [MANAGER_PROFILE.assignedUnitId],
            managerUnitId: MANAGER_PROFILE.assignedUnitId,
          },
        }));
        showToast("Sessão de gerente restrita à Unidade Moema.");
        return "/app";
      }

      if (scenario === "accountant") {
        const email = normalizedEmail || ACCOUNTANT_PROFILE.email;
        updateStore((prev) => ({
          ...prev,
          session: {
            isAuthenticated: true,
            name: ACCOUNTANT_PROFILE.name,
            email,
            role: "accountant",
            contextId: "network",
            scenario,
            linkedUnitIds: ["unit-jardins", "unit-moema", "unit-pinheiros"],
            managerUnitId: null,
          },
        }));
        showToast("Demonstração de contabilidade carregada com escopos autorizados.");
        return "/app/contabilidade";
      }

      const email = normalizedEmail || LICENSEE_PROFILE.email;
      updateStore((prev) => ({
        ...prev,
        session: {
          isAuthenticated: true,
          name: LICENSEE_PROFILE.name,
          email,
          role: "licensee",
          contextId: "licensee",
          scenario: "licensee",
          linkedUnitIds: [],
          managerUnitId: null,
        },
      }));
      showToast("Carteira de licenciado aberta em modo de demonstração.");
      return "/app/licenciado";
    },
    [showToast]
  );

  const switchContext = useCallback(
    (contextId: OwnerContextId) => {
      const current = getClientSnapshot();
      if (current.session.role === "manager" || current.session.role === "accountant") {
        showToast(
          current.session.role === "manager"
            ? "Gerentes acessam apenas a unidade vinculada ao convite."
            : "Contabilidades acessam apenas os CNPJs autorizados pelo dono."
        );
        return;
      }
      updateStore((prev) => {
        if (contextId === "licensee") {
          return { ...prev, session: { ...prev.session, contextId: "licensee" } };
        }
        if (contextId === "network") {
          const allIds: Array<UnitCnpj["id"]> = [
            "unit-jardins",
            "unit-moema",
            "unit-pinheiros",
          ];
          return {
            ...prev,
            session: {
              ...prev.session,
              role: "owner",
              contextId: "network",
              linkedUnitIds:
                prev.session.linkedUnitIds.length > 0
                  ? prev.session.linkedUnitIds
                  : allIds,
            },
          };
        }
        return {
          ...prev,
          session: {
            ...prev.session,
            role: "owner",
            contextId,
            linkedUnitIds: prev.session.linkedUnitIds.includes(contextId)
              ? prev.session.linkedUnitIds
              : [...prev.session.linkedUnitIds, contextId],
          },
        };
      });
    },
    [showToast]
  );

  const startConnectionVerification = useCallback(
    (
      appId: EcosystemAppId,
      options: { simulateMismatch: boolean; attemptEmail?: string }
    ) => {
      updateStore((prev) => ({
        ...prev,
        connections: prev.connections.map((conn) =>
          conn.id === appId
            ? {
                ...conn,
                status: "verifying",
                mismatchAttemptEmail: null,
              }
            : conn
        ),
      }));

      window.setTimeout(() => {
        const checkedAt = nowTimeLabel();
        if (options.simulateMismatch) {
          const wrongEmail =
            options.attemptEmail?.trim() || "financeiro.terceiro@gmail.com";
          updateStore((prev) => ({
            ...prev,
            connections: prev.connections.map((conn) =>
              conn.id === appId
                ? {
                    ...conn,
                    status: "email_mismatch",
                    mismatchAttemptEmail: wrongEmail,
                    lastCheckedAt: checkedAt,
                  }
                : conn
            ),
          }));
          showToast("Divergência de e-mail detectada na verificação de titularidade.");
          return;
        }

        const expectedUnits: Array<UnitCnpj["id"]> =
          appId === "ofluxo"
            ? ["unit-jardins", "unit-pinheiros"]
            : ["unit-jardins", "unit-moema"];

        updateStore((prev) => {
          const merged = Array.from(
            new Set([...prev.session.linkedUnitIds, ...expectedUnits])
          );
          return {
            ...prev,
            connections: prev.connections.map((conn) =>
              conn.id === appId
                ? {
                    ...conn,
                    status: "connected",
                    verifiedEmail: prev.session.email,
                    mismatchAttemptEmail: null,
                    syncedUnitsCount: expectedUnits.length,
                    lastCheckedAt: checkedAt,
                  }
                : conn
            ),
            session: {
              ...prev.session,
              linkedUnitIds: merged,
            },
          };
        });

        showToast(
          `${appId === "ofluxo" ? "ô!fluxo" : "volte!sempre"} conectado com titularidade confirmada.`
        );
      }, 1250);
    },
    [showToast]
  );

  const resetConnection = useCallback(
    (appId: EcosystemAppId) => {
      updateStore((prev) => ({
        ...prev,
        connections: prev.connections.map((conn) =>
          conn.id === appId
            ? {
                ...conn,
                status: "available",
                verifiedEmail: null,
                mismatchAttemptEmail: null,
                syncedUnitsCount: 0,
                lastCheckedAt: null,
              }
            : conn
        ),
      }));
      showToast(
        `Conexão com ${appId === "ofluxo" ? "ô!fluxo" : "volte!sempre"} redefinida.`
      );
    },
    [showToast]
  );

  const inviteManager = useCallback(
    (payload: { name: string; email: string; unitId: UnitCnpj["id"] }) => {
      const todayIso = new Date().toISOString().slice(0, 10);
      const newManager: TeamManager = {
        id: `mgr-${Date.now()}`,
        name: payload.name.trim(),
        email: payload.email.trim().toLowerCase(),
        unitId: payload.unitId,
        status: "Pendente",
        invitedAt: todayIso,
        lastAccess: "Aguardando aceite",
      };
      updateStore((prev) => ({
        ...prev,
        managers: [newManager, ...prev.managers],
      }));
      showToast(`Convite enviado para ${newManager.email}.`);
    },
    [showToast]
  );

  const updateManagerStatus = useCallback(
    (managerId: string, status: ManagerStatus) => {
      updateStore((prev) => ({
        ...prev,
        managers: prev.managers.map((mgr) =>
          mgr.id === managerId ? { ...mgr, status } : mgr
        ),
      }));
      showToast(`Status do gerente atualizado para ${status}.`);
    },
    [showToast]
  );

  const resendManagerInvite = useCallback(
    (managerId: string) => {
      const target = getClientSnapshot().managers.find(
        (mgr) => mgr.id === managerId
      );
      if (target) {
        showToast(`Convite reenviado para ${target.email}.`);
      }
    },
    [showToast]
  );

  const removeManager = useCallback(
    (managerId: string) => {
      updateStore((prev) => ({
        ...prev,
        managers: prev.managers.filter((mgr) => mgr.id !== managerId),
      }));
      showToast("Acesso de gerente removido da equipe.");
    },
    [showToast]
  );

  const toggleChecklistItem = useCallback(
    (unitId: UnitCnpj["id"], itemId: string) => {
      updateStore((prev) => ({
        ...prev,
        units: prev.units.map((unit) =>
          unit.id === unitId
            ? {
                ...unit,
                closingChecklist: unit.closingChecklist.map((item) =>
                  item.id === itemId ? { ...item, done: !item.done } : item
                ),
              }
            : unit
        ),
      }));
    },
    []
  );

  const resetDemo = useCallback(() => {
    clientSnapshot = SERVER_SNAPSHOT;
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore storage errors
      }
    }
    emitStoreChange();
    showToast("Ambiente de demonstração restaurado.");
  }, [showToast]);

  const availableUnits = useMemo(() => {
    if (session.role === "manager" && session.managerUnitId) {
      return units.filter((u) => u.id === session.managerUnitId);
    }
    return units.filter((u) => session.linkedUnitIds.includes(u.id));
  }, [session.linkedUnitIds, session.managerUnitId, session.role, units]);

  const activeUnit = useMemo(() => {
    if (session.contextId === "network" || session.contextId === "licensee") {
      return null;
    }
    return units.find((u) => u.id === session.contextId) ?? null;
  }, [session.contextId, units]);

  const value = useMemo<VoltePagContextValue>(
    () => ({
      session,
      availableUnits,
      activeUnit,
      connections,
      managers,
      toastMessage,
      showToast,
      loginWithScenario,
      switchContext,
      startConnectionVerification,
      resetConnection,
      inviteManager,
      updateManagerStatus,
      resendManagerInvite,
      removeManager,
      toggleChecklistItem,
      resetDemo,
    }),
    [
      session,
      availableUnits,
      activeUnit,
      connections,
      managers,
      toastMessage,
      showToast,
      loginWithScenario,
      switchContext,
      startConnectionVerification,
      resetConnection,
      inviteManager,
      updateManagerStatus,
      resendManagerInvite,
      removeManager,
      toggleChecklistItem,
      resetDemo,
    ]
  );

  return (
    <VoltePagContext.Provider value={value}>
      {children}
      {toastMessage ? (
        <div className="vp-toast no-print" role="status" aria-live="polite">
          {toastMessage}
        </div>
      ) : null}
    </VoltePagContext.Provider>
  );
}

export function useVoltePag(): VoltePagContextValue {
  const ctx = useContext(VoltePagContext);
  if (!ctx) {
    throw new Error("useVoltePag deve ser utilizado dentro de VoltePagProvider");
  }
  return ctx;
}
