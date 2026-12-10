import { Socials } from "@/constants";
import { japaneseHomePath, siteUrl } from "@/lib/siteUrl";

// schema.org Person: ties the kanji and romaji spellings to one entity for search engines.
export default function PersonJsonLd({ lang }: { lang: "en" | "ja" }) {
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${siteUrl}/#person`,
    name: lang === "ja" ? "大川力也" : "Rikiya Okawa",
    givenName: lang === "ja" ? "力也" : "Rikiya",
    familyName: lang === "ja" ? "大川" : "Okawa",
    image: `${siteUrl}/img/profile.webp`,
    description: lang === "ja"
      ? "フロントエンドエンジニア・クリエイティブデベロッパー。Next.js/TypeScript、GLSLによるWeb制作とジェネラティブアート。"
      : "Front-end engineer and creative developer building with Next.js, TypeScript and GLSL.",
    knowsAbout: ["Front-end Development", "Next.js", "TypeScript", "React", "GLSL", "Three.js", "Generative Art", "UI/UX"],
    alternateName: lang === "ja"
      ? ["Rikiya Okawa", "大川 力也", "おおかわりきや", "オオカワリキヤ"]
      : ["大川力也", "大川 力也", "おおかわりきや", "オオカワリキヤ"],
    url: `${siteUrl}${lang === "ja" ? japaneseHomePath : "/en"}`,
    jobTitle: lang === "ja" ? "フロントエンドエンジニア" : "Front-end Engineer / Creative Developer",
    sameAs: Socials.map((s) => s.link),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }}
    />
  );
}
