"use client";

import type { ReactNode } from "react";
import { Logo } from "./ui";

const STEPS = ["프로필", "경험 가져오기", "확인"];

export default function AuthShell({ children, step }: { children: ReactNode; step?: 1 | 2 | 3 }) {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <header className="row between" style={{ padding: "18px 28px", background: "#fff", borderBottom: "1px solid var(--line)" }}>
        <Logo />
        {step && (
          <ol className="row" aria-label="진행 단계" style={{ listStyle: "none", margin: 0, padding: 0, ["--gap" as string]: "8px" }}>
            {STEPS.map((t, i) => {
              const n = i + 1;
              const on = n <= step;
              return (
                <li key={t} className="row" style={{ ["--gap" as string]: "6px", fontSize: 13, fontWeight: n === step ? 800 : 600, color: on ? "var(--p)" : "#9CA3AF", flexWrap: "nowrap" }} aria-current={n === step ? "step" : undefined}>
                  <span style={{ width: 24, height: 24, borderRadius: "50%", background: on ? "var(--p)" : "#E5E7EB", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 12 }}>{n}</span>
                  <span className="desk-only">{t}</span>
                </li>
              );
            })}
          </ol>
        )}
      </header>
      <main style={{ flex: 1, display: "flex", justifyContent: "center", padding: "40px 20px 64px" }}>
        <div className="stack" style={{ width: "100%", maxWidth: 820, ["--gap" as string]: "24px" }}>{children}</div>
      </main>
    </div>
  );
}
