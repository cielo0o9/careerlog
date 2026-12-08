"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { Icon, Icon3D, PageHeader } from "@/components/ui";

export default function SharePage() {
  const { id } = useParams<{ id: string }>();
  const { data, upsertPortfolio } = useStore();
  const p = data.portfolios.find((x) => x.id === id);
  const [copied, setCopied] = useState(false);
  const isPublic = p?.isPublic !== false;
  const setPublic = (v: boolean) => { if (p) upsertPortfolio({ ...p, isPublic: v }); };
  // 서버와 첫 화면이 같아야 해서, 주소는 화면이 뜬 뒤에 채워요
  const [link, setLink] = useState("");
  useEffect(() => { setLink(`${process.env.NEXT_PUBLIC_SITE_URL || window.location.origin}/p/${id}`); }, [id]);

  return (
    <>
      <PageHeader title="공유하기" back={{ href: `/pay/done/${id}`, label: "결제 완료" }} />
      <h2 style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.35 }}>포트폴리오를<br />내보낼 준비가 됐어요</h2>
      <section className="card stack">
        <b>공유 링크</b>
        <div className="row" style={{ flexWrap: "nowrap", ["--gap" as string]: "8px" }}>
          <span className="grow" style={{ height: 46, borderRadius: 12, background: "#F5F6FA", display: "flex", alignItems: "center", padding: "0 12px", fontSize: 12, overflow: "hidden", whiteSpace: "nowrap" }}>{link}</span>
          <button className="btn sm" style={{ background: copied ? "#10B981" : "var(--l)", color: copied ? "#fff" : "var(--p)" }} onClick={() => { navigator.clipboard?.writeText(link); setCopied(true); }}>
            <Icon name={copied ? "check" : "link"} size={14} color={copied ? "#fff" : "var(--p)"} stroke={3} />{copied ? "복사됨" : "복사"}
          </button>
        </div>
        <label className="row between" style={{ fontSize: 13, cursor: "pointer" }}>
          <span>링크로 공개하기</span>
          <input type="checkbox" checked={isPublic} onChange={(e) => setPublic(e.target.checked)} style={{ width: 22, height: 22, accentColor: "var(--p)" }} />
        </label>
        <span className="small muted">{isPublic ? "링크를 받은 사람은 로그인 없이 볼 수 있어요." : "공개를 껐어요. 링크로 열면 볼 수 없다고 나와요."}</span>
        {isPublic && <Link href={`/p/${id}`} className="btn btn-secondary sm" style={{ alignSelf: "flex-start" }}><Icon name="share" size={14} />공개 화면 미리 보기</Link>}
      </section>
      <section className="card row" style={{ flexWrap: "nowrap" }}>
        <Icon3D name="doc" size={40} />
        <span className="grow stack" style={{ ["--gap" as string]: "3px" }}><b>PDF로 저장</b><span className="small muted">{p ? `${p.position} 포트폴리오` : "포트폴리오"}</span></span>
        <Link href={`/portfolios/${id}`} className="btn btn-light sm">열기</Link>
      </section>
      <Link href="/portfolios" className="btn btn-primary block">내 포트폴리오 보기</Link>
    </>
  );
}
