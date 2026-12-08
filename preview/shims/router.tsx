"use client";
/**
 * 미리보기용 라우터.
 * Claude 안의 미리보기 페이지는 주소창 경로를 바꿀 수 없어서, 화면 이동을 메모리에서 처리해요.
 * next/link, next/navigation 을 이 파일로 바꿔 끼워서 앱 코드는 그대로 써요.
 */
import { createContext, useContext } from "react";

export type Nav = {
  path: string; // 쿼리 포함 (/records?cat=성과)
  params: Record<string, string>;
  push: (href: string) => void;
  replace: (href: string) => void;
  back: () => void;
};

export const NavContext = createContext<Nav>({ path: "/", params: {}, push: () => {}, replace: () => {}, back: () => {} });
export const useNav = () => useContext(NavContext);
