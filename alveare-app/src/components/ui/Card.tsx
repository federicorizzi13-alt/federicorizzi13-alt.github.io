import type { HTMLAttributes } from "react";

export function Card({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-2xl border border-line bg-card p-5 shadow-sm transition-shadow duration-300 ${className}`}
      {...props}
    />
  );
}

export function Badge({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "honey" | "teal" | "warn";
  children: React.ReactNode;
}) {
  const tones: Record<string, string> = {
    neutral: "bg-paper text-warmgray border border-line",
    honey: "bg-honey/20 text-honey-dark border border-honey/40",
    teal: "bg-teal/10 text-teal border border-teal/30",
    warn: "bg-red-50 text-red-700 border border-red-200",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}
