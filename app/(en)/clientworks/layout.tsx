import { connection } from "next/server";
import type { Metadata } from "next";
import Navbar from "@/components/en/main/Navbar";

export const metadata: Metadata = {
  title: "Client Work — Rikiya Okawa",
  description:
    "Production front-end for brands in Japan: campaign sites, landing pages and ongoing site operations for Timberland, VANS, Dickies, Lacoste, Meiji and Kikkoman.",
  keywords: [
    "大川力也", "大川 力也", "おおかわ りきや", "オオカワ リキヤ",
    "おおかわりきや", "オオカワリキヤ", "Rikiya Okawa", "Ricky Okawa", "Ricky O'kawa"
  ],
};

export default async function RootLayout({
  children,
  modal,
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  if (process.env.SAKURA_STATIC_EXPORT !== "1") await connection();

  return (
    <div lang="en">
      <Navbar />
      {children}
      {/* Parallel route slot for intercepted modal */}
      {modal}
    </div>
  );
}
