import { useNav } from "./router";

export function useRouter() {
  const n = useNav();
  return { push: n.push, replace: n.replace, back: n.back, refresh: () => {}, prefetch: () => {}, forward: () => {} };
}

export function usePathname() {
  return useNav().path.split("?")[0];
}

export function useSearchParams() {
  const q = useNav().path.split("?")[1] || "";
  return new URLSearchParams(q);
}

export function useParams<T extends Record<string, string>>() {
  return useNav().params as T;
}

export function redirect(href: string): never {
  throw new Error("redirect not supported in preview: " + href);
}

export function notFound(): never {
  throw new Error("not found");
}
