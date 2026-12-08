"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useStore, canExport } from "@/lib/store";
import type { Portfolio } from "@/lib/types";
import { useState } from "react";
import { Chip, Empty, Icon, Icon3D, PageHeader, SecHead, won } from "@/components/ui";
import { PRICES } from "@/lib/types";
import { PortfolioDoc } from "@/components/PortfolioDoc";
import { countRedactions } from "@/lib/redact";

const TEMPLATES: Portfolio["template"][] = ["케이스 스터디", "심플", "원페이지"];

/** 민감 정보 가림: 켜면 금액·연락처는 자동으로, 고객사명 같은 단어는 적은 대로 가려요 */
function RedactPanel({ p, texts, set }: { p: Portfolio; texts: string[]; set: (patch: Partial<Portfolio>) => void }) {
  const r = p.redact ?? { on: false, words: [] };
  const [word, setWord] = useState("");
  const n = countRedactions(texts, r);
  const add = () => { const w = word.trim(); if (w && !r.words.includes(w)) set({ redact: { ...r, words: [...r.words, w] } }); setWord(""); };
  return (
    <section className="card stack" style={{ ["--gap" as string]: "12px" }}>
      <div className="row nowrap">
        <Icon3D name="lock" size={32} />
        <div className="grow stack" style={{ ["--gap" as string]: "0px" }}>
          <b>민감 정보 가리기</b>
          <span className="t-cap muted">{r.on ? (n ? `${n}곳을 가렸어요` : "가릴 내용이 없어요") : "금액·연락처·고객사명을 가려요"}</span>
        </div>
        <button role="switch" aria-checked={r.on} aria-label="민감 정보 가리기" onClick={() => set({ redact: { ...r, on: !r.on } })}
          style={{ width: 46, height: 28, borderRadius: 14, border: 0, padding: 3, cursor: "pointer", background: r.on ? "var(--p)" : "#D5D8E2", transition: "background-color .2s", flexShrink: 0 }}>
          <span style={{ display: "block", width: 22, height: 22, borderRadius: "50%", background: "#fff", transform: `translateX(${r.on ? 18 : 0}px)`, transition: "transform .2s var(--ease)", boxShadow: "0 1px 3px rgba(0,0,0,.2)" }} />
        </button>
      </div>
      {r.on && (
        <>
          <div className="row" style={{ ["--gap" as string]: "6px" }}>
            {r.words.map((w) => (
              <button key={w} className="tag gray tap" style={{ border: 0, cursor: "pointer", gap: 4 }} aria-label={`${w} 빼기`} onClick={() => set({ redact: { ...r, words: r.words.filter((x) => x !== w) } })}>{w}<span style={{ opacity: 0.6 }}>×</span></button>
            ))}
            <form onSubmit={(e) => { e.preventDefault(); add(); }} style={{ display: "contents" }}>
              <input aria-label="가릴 단어 추가" value={word} onChange={(e) => setWord(e.target.value)} onBlur={add} placeholder="+ 고객사명·코드명"
                style={{ border: "1px dashed var(--p-line)", background: "transparent", borderRadius: 6, height: 22, padding: "0 8px", fontSize: 12, width: 120, color: "var(--p)", outline: "none" }} />
            </form>
          </div>
          <span className="t-cap muted">가리는 동안에는 문장 수정이 잠겨요. 성과 비율(%)은 그대로 보여요.</span>
        </>
      )}
    </section>
  );
}

export default function PreviewPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, ready, upsertPortfolio, useCredit } = useStore();
  const p = data.portfolios.find((x) => x.id === id);
  if (!ready) return null;
  if (!p) return <Empty icon="doc" title="포트폴리오를 찾을 수 없어요" action={<Link href="/portfolios" className="btn btn-light sm">내 포트폴리오</Link>} />;

  const recs = data.records.filter((r) => p.selectedRecordIds.includes(r.id));
  const exportable = canExport(p, data.credits);
  const set = (patch: Partial<Portfolio>) => upsertPortfolio({ ...p, ...patch });
  const texts = [p.headline, p.summary, ...p.keyMetrics.flatMap((m) => [m.value, m.label]), ...recs.flatMap((r) => [r.title, r.problem, r.action, r.result])];
  
  async function exportPdf() {
    // 결제했거나 남은 이용권을 1개 써서 내보내요. 안 되면 결제 화면으로
    if (!(await useCredit(p!.id))) { router.push(`/pay/${p!.id}`); return; }
    setTimeout(() => window.print(), 50);
  }
  async function share() {
    router.push((await useCredit(p!.id)) ? `/share/${p!.id}` : `/pay/${p!.id}`);
  }
  const status = p.paid ? "결제 완료 · PDF와 링크를 쓸 수 있어요" : data.credits > 0 ? `남은 이용권 ${data.credits}건으로 바로 내보낼 수 있어요` : `미리보기와 수정은 무료, 내보낼 때 ${won(PRICES.single)}`;

  return (
    <>
      <div className="no-print">
        <PageHeader title="포트폴리오 미리보기" mobileTitle="미리보기" sub={p.redact?.on ? "민감 정보를 가린 상태예요" : "문장을 눌러 바로 고칠 수 있어요"} back={{ href: "/portfolios", label: "내 포트폴리오" }}
          mobileRight={<button className="iconbtn" aria-label="공유" onClick={share}><Icon name="share" size={18} /></button>} />
      </div>
      <div className="hscroll mobile-flex no-print">
        {TEMPLATES.map((t) => <Chip key={t} on={p.template === t} onClick={() => set({ template: t })}>{t}</Chip>)}
      </div>
      <div className="cols">
        <div className="main-col" style={{ gap: 12 }}>
          <article key={p.template} className="card flush print-doc rise" style={{ boxShadow: "var(--sh-2)", maxWidth: 720, width: "100%", margin: "0 auto" }}>
            <PortfolioDoc p={p} recs={recs} profile={data.profile} set={set} />
          </article>
          <div className="mobile-block no-print"><RedactPanel p={p} texts={texts} set={set} /></div>
          <span className="t-cap muted center mobile-block no-print">{status}</span>
        </div>

        <aside className="side-col no-print">
          <section className="card stack desk-only">
            <SecHead title="템플릿" />
            <div className="row" style={{ ["--gap" as string]: "8px" }}>
              {TEMPLATES.map((t) => <Chip small key={t} on={p.template === t} onClick={() => set({ template: t })}>{t}</Chip>)}
            </div>
            <span className="t-sm muted">문장을 눌러 바로 고칠 수 있어요. 고친 내용은 자동 저장돼요.</span>
          </section>
          <div className="desk-only"><RedactPanel p={p} texts={texts} set={set} /></div>
          <section className="card stack desk-only">
            <div className="row between"><span className="sub">포트폴리오 1건</span><b>{p.paid ? "결제 완료" : won(PRICES.single)}</b></div>
            <span className="t-sm muted">{status}</span>
          </section>
          <div className="mob-bottom">
            <div className="cta-row">
              <button className="btn btn-secondary md" style={{ flex: "0 0 38%" }} onClick={exportPdf}>PDF 저장</button>
              <button className="btn btn-primary md grow" onClick={share}><Icon name="link" size={18} color="#fff" />{exportable ? "링크로 공유" : "결제하고 공유"}</button>
            </div>
          </div>
          <Link href="/match" className="btn btn-secondary sm desk-only">공고 다시 고르기</Link>
        </aside>
      </div>
    </>
  );
}
