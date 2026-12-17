"use client";

import { useRef } from "react";
import type { Locale } from "../site-config";

const platforms = [
  ["</>", "Web", "Next.js · React · TypeScript"],
  ["▣", "Android", "Expo · React Native"],
  ["⇄", "Backend", "Node.js · Fastify · Python"],
  ["▤", "SQL", "PostgreSQL · SQLite"],
  ["☁", "Cloud", "Cloudflare Pages · Workers · Docker"],
  ["⌘", "IA / AI", "MCP · n8n · PaddleOCR"],
];

export default function TechnologyCarousel({ locale }: { locale: Locale }) {
  const track = useRef<HTMLDivElement>(null);
  function move(direction: number) {
    const el = track.current;
    if (!el) return;
    const end = el.scrollWidth - el.clientWidth;
    const step = el.firstElementChild?.getBoundingClientRect().width ?? el.clientWidth;
    const next = el.scrollLeft + direction * (step + 16);
    el.scrollTo({ left: direction > 0 && el.scrollLeft >= end - 2 ? 0 : direction < 0 && el.scrollLeft <= 1 ? end : next });
  }
  return <div className="tech-carousel">
    <div ref={track} className="tech-track" tabIndex={0} role="region" aria-label={locale === "es" ? "Tecnologías" : "Technologies"}>
      {platforms.map(([icon, name, stack]) => <article key={name}><b aria-hidden="true">{icon}</b><h3>{name}</h3><p>{stack}</p></article>)}
    </div>
    <div className="tech-controls">{[-1, 1].map((dir) => <button key={dir} type="button" onClick={() => move(dir)} aria-label={dir < 0 ? (locale === "es" ? "Anterior" : "Previous") : (locale === "es" ? "Siguiente" : "Next")}>{dir < 0 ? "←" : "→"}</button>)}</div>
  </div>;
}
