import { companyLines } from "@/lib/company";

/** 사업자 정보 한 줄 묶음 (약관·결제 화면 하단) */
export function CompanyInfo() {
  const lines = companyLines();
  if (!lines.length) return null;
  return (
    <div className="t-cap muted" style={{ display: "flex", flexWrap: "wrap", gap: "2px 10px", lineHeight: 1.7 }}>
      {lines.map(([k, v]) => <span key={k}>{k} {v}</span>)}
    </div>
  );
}
