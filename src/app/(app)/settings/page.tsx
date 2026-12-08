"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { Chip, Field, Icon, Icon3D, PageHeader, Soon, dateKo, won } from "@/components/ui";

const ROLES = ["디자이너", "기획자·PM", "개발자", "마케터", "데이터 분석", "기타"];
const YEARS = ["신입", "1~3년", "3~7년", "7년 이상"];

export default function SettingsPage() {
  const router = useRouter();
  const { data, saveProfile, reset, session, setWeeklyMail } = useStore();
  const [pf, setPf] = useState(data.profile);
  const [saved, setSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  useEffect(() => {
    setPf(data.profile);
  }, [data.profile]);

  function exportData() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "핏폴리오_내데이터.json";
    a.click();
  }

  const Row = ({ icon, title, sub, right }: { icon: string; title: string; sub: string; right: React.ReactNode }) => (
    <div className="row" style={{ padding: "12px 0", flexWrap: "nowrap" }}>
      <Icon3D name={icon} size={34} />
      <span className="grow stack" style={{ ["--gap" as string]: "2px" }}><b style={{ fontWeight: 600 }}>{title}</b><span className="small muted">{sub}</span></span>
      {right}
    </div>
  );

  return (
    <>
      <PageHeader title="설정" sub="계정, 연동, 결제, 개인정보를 관리해요" back={{ href: "/profile", label: "내 정보" }} />

      <section className="card stack" id="account">
        <h2 className="h-sec">계정</h2>
        <div className="grid" style={{ ["--min" as string]: "220px", ["--gap" as string]: "12px" }}>
          <Field label="이름" value={pf.name} onChange={(v) => setPf({ ...pf, name: v })} />
          <Field label="이메일" value={pf.email} onChange={(v) => setPf({ ...pf, email: v })} />
          <Field label="직함" value={pf.title} onChange={(v) => setPf({ ...pf, title: v })} />
        </div>
        <span className="label">직군</span>
        <div className="row" style={{ ["--gap" as string]: "8px" }}>{ROLES.map((r) => <Chip small key={r} on={pf.role === r} onClick={() => setPf({ ...pf, role: r })}>{r}</Chip>)}</div>
        <span className="label">연차</span>
        <div className="row" style={{ ["--gap" as string]: "8px" }}>{YEARS.map((r) => <Chip small key={r} on={pf.years === r} onClick={() => setPf({ ...pf, years: r })}>{r}</Chip>)}</div>
        <div className="row">
          <button className="btn btn-primary sm" onClick={() => { saveProfile(pf); setSaved(true); }}>변경 저장</button>
          {saved && <span className="small" style={{ color: "#059669", fontWeight: 600 }}>저장했어요</span>}
        </div>
      </section>

      <section className="card divided" id="integrations" style={{ paddingTop: 10 }}>
        <h2 className="h-sec" style={{ paddingBottom: 10 }}>연동 관리</h2>
        <Row icon="doc" title="이력서 파일" sub="PDF, DOCX 업로드" right={<Link href="/onboarding/import" className="btn btn-light sm">업로드</Link>} />
        <Row icon="folder" title="노션" sub="프로젝트 페이지 가져오기" right={<Soon />} />
        <Row icon="link" title="깃허브" sub="커밋과 PR로 개발 기록 만들기" right={<Soon />} />
        <Row icon="bell" title="주간 기록 알림 메일" sub="매주 월요일 아침, 이번 주 기록을 알려드려요" right={<button role="switch" aria-checked={data.weeklyMail !== false} aria-label="주간 기록 알림 메일" onClick={() => setWeeklyMail(data.weeklyMail === false)}
            style={{ width: 46, height: 28, borderRadius: 14, border: 0, padding: 3, cursor: "pointer", background: data.weeklyMail !== false ? "var(--p)" : "#D5D8E2", flexShrink: 0 }}>
            <span style={{ display: "block", width: 22, height: 22, borderRadius: "50%", background: "#fff", transform: `translateX(${data.weeklyMail !== false ? 18 : 0}px)`, transition: "transform .2s" }} />
          </button>} />
        <Row icon="bell" title="캘린더" sub="일정으로 주간 기록 알림" right={<Soon />} />
      </section>

      <section className="card divided" id="payments" style={{ paddingTop: 10 }}>
        <h2 className="h-sec" style={{ paddingBottom: 10 }}>결제 내역 · 남은 이용권 {data.credits}건</h2>
        {data.payments.length === 0 ? <p className="small muted" style={{ padding: "12px 0" }}>결제 내역이 없어요.</p> :
          data.payments.map((p) => (
            <div key={p.id} className="row" style={{ padding: "12px 0", fontSize: 13 }}>
              <b className="grow">{p.title}</b><span className="muted">{dateKo(p.createdAt)}</span><span className="muted">{p.method}</span><b>{won(p.amount)}</b>
            </div>
          ))}
      </section>

      <section className="card divided" id="privacy" style={{ paddingTop: 10 }}>
        <h2 className="h-sec" style={{ paddingBottom: 10 }}>개인정보 및 보안</h2>
        <Row icon="lock" title="AI 학습에 쓰지 않아요" sub="기록은 포트폴리오를 만드는 데만 쓰여요" right={<Icon name="check" size={20} color="#10B981" stroke={3} />} />
        <Row icon="spark" title="민감 정보 자동 가림" sub="포트폴리오 미리보기에서 켜고 끌 수 있어요" right={<Icon name="check" size={20} color="#10B981" stroke={3} />} />
        <Row icon="doc" title="내 데이터 내보내기" sub="모든 기록을 JSON 파일로 받아요" right={<button className="btn btn-secondary sm" onClick={exportData}>내보내기</button>} />
        <Row icon="receipt" title="약관 및 정책" sub="이용약관, 개인정보처리방침" right={<Link href="/terms" className="btn btn-secondary sm">보기</Link>} />
        {!session && <Row icon="chart" title="샘플 데이터로 초기화" sub="예시 기록이 있는 처음 상태로 되돌려요" right={<button className="btn btn-secondary sm" onClick={() => { reset(); router.push("/home"); }}>초기화</button>} />}
        <Row icon="bookmark" title="계정 삭제" sub="모든 기록과 포트폴리오가 영구 삭제돼요"
          right={<button className="btn btn-danger sm" onClick={() => setConfirmDelete(true)}>계정 삭제</button>} />
        {confirmDelete && (
          <div className="notice warn" style={{ flexWrap: "wrap" }}>
            <span className="grow">정말 삭제할까요? 기록 {data.records.length}개와 포트폴리오 {data.portfolios.length}개가 사라지고 되돌릴 수 없어요.</span>
            <button className="btn btn-secondary sm" onClick={() => setConfirmDelete(false)}>취소</button>
            <Link href="/settings/delete" className="btn btn-danger sm">삭제하기</Link>
          </div>
        )}
      </section>
    </>
  );
}
