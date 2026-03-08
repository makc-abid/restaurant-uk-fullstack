import React from "react";

export function Card({ className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`
        rounded-2xl
        border border-gold-500/20
        bg-white/[0.035]
        backdrop-blur
        shadow-soft
        transition
        hover:-translate-y-0.5
        hover:shadow-[0_20px_40px_-20px_rgba(212,175,55,0.45)]
        ${className}
      `}
      {...props}
    />
  );
}

export function CardHeader({ className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`p-5 pb-3 ${className}`} {...props} />;
}

export function CardContent({ className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`p-5 pt-0 ${className}`} {...props} />;
}
