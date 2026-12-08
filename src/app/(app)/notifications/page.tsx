"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { Icon3D, PageHeader } from "@/components/ui";

export default function NotificationsPage() {
  const { data, update } = useStore();
  const unread = data.notices.filter((n) => n.unread).length;
  const read = (id?: string) => update((d) => ({ ...d, notices: d.notices.map((n) => (!id || n.id === id ? { ...n, unread: false } : n)) }));

  return (
    <>
      <PageHeader title="알림" back={{ href: "/home", label: "홈" }} mobileRight={<button className="small" style={{ border: 0, background: "none", color: "var(--p)", fontWeight: 600, cursor: "pointer" }} onClick={() => read()}>모두 읽음</button>} sub={`읽지 않은 알림 ${unread}개`} actions={<button className="btn btn-secondary sm" onClick={() => read()}>모두 읽음</button>} />
      <section className="card divided" style={{ padding: "6px 22px" }}>
        {data.notices.map((n) => (
          <Link key={n.id} href={n.href} onClick={() => read(n.id)} className="row" style={{ textDecoration: "none", color: "var(--d)", padding: "16px 0", flexWrap: "nowrap" }}>
            <Icon3D name={n.icon} size={42} />
            <span className="grow stack" style={{ ["--gap" as string]: "3px" }}><b>{n.title}</b><span className="small muted">{n.body}</span></span>
            <span className="small muted" style={{ whiteSpace: "nowrap" }}>{n.when}</span>
            <span style={{ width: 9, height: 9, borderRadius: "50%", background: n.unread ? "var(--p)" : "transparent", flexShrink: 0 }} />
          </Link>
        ))}
      </section>
    </>
  );
}
