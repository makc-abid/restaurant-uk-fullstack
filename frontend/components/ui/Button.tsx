import React from "react";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "gold" | "outline" | "ghost";
};

export function Button({ className = "", variant = "gold", ...props }: Props) {
  const base =
    "inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition disabled:opacity-60 disabled:cursor-not-allowed";

  const variants: Record<string, string> = {
    gold:
      "bg-gradient-to-b from-gold-400 to-gold-600 text-ink-950 shadow-glow hover:brightness-110",
    outline:
      "border border-gold-500/50 bg-transparent text-gold-200 hover:bg-gold-500/10",
    ghost:
      "bg-transparent text-zinc-200 hover:bg-white/5",
  };

  return <button className={`${base} ${variants[variant]} ${className}`} {...props} />;
}
