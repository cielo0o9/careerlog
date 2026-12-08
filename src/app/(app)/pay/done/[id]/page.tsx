"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { Icon, Icon3D } from "@/components/ui";

export default function PayDonePage() {
  const { id } = useParams<{ id: string }>();
  const { data } = useStore();
  const p = data.portfolios.find((x) => x.id === id);
  const [copied, setCopied] = useState(false);
  // 서버와 첫 화면이 같아야 해서, 주소는 화면이 뜬 뒤에 채워요
  const [link, setLink] = useState("");
  useEffect(() => { setLink(`${process.env.NEXT_PUBLIC_SITE_URL || window.location.origin}/portfolios/${id}`); }, [id]);

  return (
    <div className="stack" style={{ maxWidth: 640, width: "100%", margin: "0 auto", ["--gap" as string]: "18px" }}>
      <div className="stack center" style={{ alignItems: "center", ["--gap" as string]: "12px", paddingTop: 10 }}>
        <svg width="96" height="96" viewBox="0 0 48 48" aria-hidden="true" style={{ filter: "drop-shadow(0 14px 18px rgba(5,150,105,.35))" }}>
          <defs><linearGradient id="pd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6EE7B7" /><stop offset="1" stopColor="#059669" /></linearGradient></defs>
          <circle cx="24" cy="24" r="21" fill="url(#pd)" />
          <path d="M14.5 24.5l6.5 6.5 13-14" stroke="#fff" strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h1 className="h-page">포트폴리오가 완성됐어요</h1>
        <p className="muted">PDF로 받거나 링크로 바로 공유하세요</p>
      </div>
      {p && (
        <section className="card flush">
          {p.cover && <img src={p.cover} alt="" style={{ width: "100%", height: 170, objectFit: "cover", display: "block" }} />}
          <div className="row" style={{ padding: 18, flexWrap: "nowrap" }}>
            <Icon3D name="doc" size={40} />
            <div className="stack" style={{ ["--gap" as string]: "2px" }}><b>{p.position} 포트폴리오</b><span className="small muted">{p.company || "회사명 미확인"} 맞춤</span></div>
          </div>
        </section>
      )}
      <section className="card stack">
        <h2 className="h-sec">공유 링크</h2>
        <div className="row" style={{ ["--gap" as string]: "10px" }}>
          <span className="grow" style={{ height: 48, borderRadius: 12, background: "#F5F6FA", display: "flex", alignItems: "center", padding: "0 14px", fontSize: 13, overflow: "hidden", whiteSpace: "nowrap", minWidth: 200 }}>{link}</span>
          <button className="btn btn-light sm" onClick={() => { navigator.clipboard?.writeText(link); setCopied(true); }}>
            <Icon name={copied ? "check" : "link"} size={16} />{copied ? "복사됨" : "링크 복사"}
          </button>
          <Link href={`/share/${id}`} className="btn btn-secondary sm"><Icon name="share" size={16} />PDF·공유</Link>
        </div>
        <span className="small muted">링크를 받은 사람은 로그인 없이 볼 수 있어요. (정식 출시 후 열려요)</span>
      </section>
      <div className="row">
        <Link href="/portfolios" className="btn btn-primary grow">내 포트폴리오 보기</Link>
        <Link href="/home" className="btn btn-secondary grow">홈으로</Link>
      </div>
    </div>
  );
}
