"use client";

/**
 * 공개 포트폴리오 (링크를 받은 사람이 로그인 없이 보는 화면)
 * 결제했고 공개로 둔 포트폴리오만 보여요.
 * Supabase 연결 시: public_portfolio() 함수로 서버에서 읽어요(로그인 불필요).
 * 연결 전(미리보기): 이 기기에 저장된 데이터에서 찾아요.
 */
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import { rowToPortfolio, rowToRecord } from "@/lib/sync";
import type { CareerRecord, Portfolio, Profile } from "@/lib/types";
import { PortfolioDoc } from "@/components/PortfolioDoc";
import { Icon, Icon3D, Logo } from "@/components/ui";

export default function PublicPortfolioPage() {
  const { id } = useParams<{ id: string }>();
  const { data, ready: localReady } = useStore();
  const sb = supabase();
  const [remote, setRemote] = useState<{ p: Portfolio; recs: CareerRecord[]; profile: Profile } | null>(null);
  const [remoteDone, setRemoteDone] = useState(!sb);

  useEffect(() => {
    if (!sb) return;
    sb.rpc("public_portfolio", { pid: id }).then(({ data: d }) => {
      const v = d as { portfolio: Record<string, unknown>; profile: Partial<Profile>; records: Record<string, unknown>[] } | null;
      if (v?.portfolio) {
        setRemote({
          p: rowToPortfolio(v.portfolio),
          recs: v.records.map(rowToRecord),
          profile: { name: "", title: "", role: "", years: "", status: "", email: "", loggedIn: false, onboarded: true, ...v.profile },
        });
      }
      setRemoteDone(true);
    });
  }, [sb, id]);

  const local = data.portfolios.find((x) => x.id === id);
  const p = sb ? remote?.p : local;
  const recs = sb ? remote?.recs ?? [] : p ? data.records.filter((r) => p.selectedRecordIds.includes(r.id)) : [];
  const profile = sb ? remote?.profile ?? data.profile : data.profile;
  const visible = !!p && p.paid && p.isPublic !== false;
  const ready = sb ? remoteDone : localReady;

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <header className="no-print" style={{ position: "sticky", top: 0, zIndex: 5, background: "rgba(255,255,255,.92)", backdropFilter: "blur(10px)", borderBottom: "1px solid var(--line)" }}>
        <div className="row between nowrap" style={{ maxWidth: 840, margin: "0 auto", padding: "12px 20px" }}>
          <Logo size={22} />
          <Link href="/" className="btn btn-light sm">나도 만들기</Link>
        </div>
      </header>
      <main style={{ maxWidth: 840, margin: "0 auto", padding: "24px 16px 64px" }}>
        {!ready ? null : visible ? (
          <div className="stack" style={{ ["--gap" as string]: "16px" }}>
            <article className="card flush print-doc rise" style={{ boxShadow: "var(--sh-2)", maxWidth: 760, width: "100%", margin: "0 auto" }}>
              <PortfolioDoc p={p!} recs={recs} profile={profile} />
            </article>
            <div className="row no-print" style={{ justifyContent: "center", ["--gap" as string]: "10px" }}>
              <button className="btn btn-secondary md" onClick={() => window.print()}><Icon name="doc" size={18} />PDF로 저장</button>
            </div>
            <p className="t-cap muted center no-print">핏폴리오로 만든 포트폴리오예요. AI 질문에 답하면 경력이 쌓이고, 공고 하나로 맞춤 포트폴리오가 완성돼요.</p>
          </div>
        ) : (
          <div className="card center stack" style={{ alignItems: "center", padding: "48px 24px", maxWidth: 480, margin: "40px auto", ["--gap" as string]: "10px" }}>
            <Icon3D name="lock" size={56} />
            <b style={{ fontSize: 17 }}>볼 수 없는 포트폴리오예요</b>
            <span className="t-sm muted">주소가 틀렸거나, 만든 사람이 공개를 껐어요.</span>
            <Link href="/" className="btn btn-light sm" style={{ marginTop: 8 }}>핏폴리오 알아보기</Link>
          </div>
        )}
      </main>
    </div>
  );
}
