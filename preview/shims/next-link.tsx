import { forwardRef, type AnchorHTMLAttributes, type MouseEvent } from "react";
import { useNav } from "./router";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { href: string | { pathname?: string; query?: Record<string, string> }; prefetch?: boolean; replace?: boolean; scroll?: boolean };

function toHref(h: Props["href"]) {
  if (typeof h === "string") return h;
  const q = h.query ? "?" + new URLSearchParams(h.query).toString() : "";
  return (h.pathname || "/") + q;
}

const Link = forwardRef<HTMLAnchorElement, Props>(function Link({ href, prefetch: _p, replace, scroll: _s, onClick, ...rest }, ref) {
  const nav = useNav();
  const to = toHref(href);
  function click(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented || !to.startsWith("/")) return;
    e.preventDefault();
    if (replace) nav.replace(to);
    else nav.push(to);
  }
  return <a ref={ref} href={to} onClick={click} {...rest} />;
});

export default Link;
