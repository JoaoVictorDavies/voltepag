"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
  prompt: () => Promise<void>;
}

let deferredPromptRef: BeforeInstallPromptEvent | null = null;
const promptListeners = new Set<() => void>();

function notifyPromptListeners() {
  promptListeners.forEach((listener) => listener());
}

function subscribePrompt(listener: () => void) {
  promptListeners.add(listener);
  return () => {
    promptListeners.delete(listener);
  };
}

function getHasDeferredPrompt(): boolean {
  return deferredPromptRef !== null;
}

function getServerFalse(): boolean {
  return false;
}

function detectStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true
  );
}

function detectIOS(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    (window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1)
  );
}

function subscribeStandalone(listener: () => void) {
  if (typeof window === "undefined") return () => undefined;
  const mq = window.matchMedia("(display-mode: standalone)");
  mq.addEventListener("change", listener);
  window.addEventListener("appinstalled", listener);
  return () => {
    mq.removeEventListener("change", listener);
    window.removeEventListener("appinstalled", listener);
  };
}

function subscribeStatic() {
  return () => undefined;
}

export function usePwaInstall() {
  const canPromptNative = useSyncExternalStore(
    subscribePrompt,
    getHasDeferredPrompt,
    getServerFalse
  );
  const isStandalone = useSyncExternalStore(
    subscribeStandalone,
    detectStandalone,
    getServerFalse
  );
  const isIOS = useSyncExternalStore(subscribeStatic, detectIOS, getServerFalse);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  useEffect(() => {
    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      deferredPromptRef = event as BeforeInstallPromptEvent;
      notifyPromptListeners();
    };

    const handleInstalled = () => {
      deferredPromptRef = null;
      notifyPromptListeners();
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  const triggerInstall = useCallback(async (): Promise<"accepted" | "dismissed" | "guide"> => {
    if (deferredPromptRef) {
      await deferredPromptRef.prompt();
      const choice = await deferredPromptRef.userChoice;
      deferredPromptRef = null;
      notifyPromptListeners();
      return choice.outcome;
    }
    setIsGuideOpen(true);
    return "guide";
  }, []);

  const openGuide = useCallback(() => setIsGuideOpen(true), []);
  const closeGuide = useCallback(() => setIsGuideOpen(false), []);

  return {
    canPromptNative,
    isStandalone,
    isIOS,
    isGuideOpen,
    triggerInstall,
    openGuide,
    closeGuide,
  };
}
