import type { ReactNode } from "react";
import "./card.css";

export function Card({ title, children }: { title?: string; children: ReactNode }) {
  return <section className="g-card">{title && <h5 className="g-card-title">{title}</h5>}{children}</section>;
}
