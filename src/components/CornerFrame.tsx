import type { ReactNode } from "react";

export function CornerFrame({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`corner-frame ${className}`.trim()}>
      <img className="bracket tl" src="/corner-bracket.svg" alt="" />
      <img className="bracket tr" src="/corner-bracket.svg" alt="" />
      <img className="bracket bl" src="/corner-bracket.svg" alt="" />
      <img className="bracket br" src="/corner-bracket.svg" alt="" />
      {children}
    </section>
  );
}
