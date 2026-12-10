/**
 * 사업자 정보 (사이트 하단·약관·결제 심사에 쓰여요)
 * 사업자등록과 통신판매업 신고가 끝나면 빈칸을 채우세요. 빈칸은 화면에 표시되지 않아요.
 */
export const COMPANY = {
  brand: "핏폴리오", // 서비스 이름 (플랫폼마다 다름)
  name: "시엘로", // 상호 = 사업자등록증의 회사 이름 (여러 플랫폼을 함께 운영하는 회사 이름)
  ceo: "박하늘", // 대표자
  bizNo: "889-08-03240", // 사업자등록번호 (예: 123-45-67890)
  ecommerceNo: "", // 통신판매업 신고번호 (예: 제2026-서울강남-01234호)
  address: "인천광역시 미추홀구 주안동로25번길 17-1, 5층(주안동)", // 사업장 주소
  email: "fitfolio26@gmail.com", // 고객 문의 메일
  phone: "010-4965-9751", // 고객 문의 전화
  privacyOfficer: "박하늘", // 개인정보 보호책임자 이름 (보통 대표자)
  hosting: "Vercel Inc.", // 호스팅 제공자
};

/** 채워진 항목만 [이름, 값] 으로 */
export function companyLines(): [string, string][] {
  const c = COMPANY;
  return ([
    ["상호", c.name], ["대표", c.ceo], ["사업자등록번호", c.bizNo], ["통신판매업 신고", c.ecommerceNo || "신고 준비 중"],
    ["주소", c.address], ["문의", [c.email, c.phone].filter(Boolean).join(" · ")], ["호스팅", c.hosting],
  ] as [string, string][]).filter(([, v]) => v);
}
