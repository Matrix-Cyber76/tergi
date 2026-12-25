"use client";
import Link from "next/link";

export default function Brand({ lang, compact = false }: { lang: string; compact?: boolean }) {
  return (
    <Link className={`brand akve-brand tergi-brand${compact ? " compact" : ""}`} href="/"
      aria-label={lang === "ka" ? "თერგი — მთავარი გვერდი" : "Tergi — home"}>
      <img className="tergi-wordmark" src={lang === "en" ? "/tergi-logo-en.svg" : "/tergi-logo.svg"} width={2008} height={460} style={{aspectRatio: "2008 / 460"}} alt="" aria-hidden="true" />
    </Link>
  );
}
