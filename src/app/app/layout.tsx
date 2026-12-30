import React from "react";
import { AppShell } from "@/components/shell/AppShell";

export default function AppAreaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppShell>{children}</AppShell>;
}
