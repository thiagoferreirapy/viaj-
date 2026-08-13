import type { Metadata } from "next";
import { ViajaApp } from "./viaja-app";

export const metadata: Metadata = {
  title: "VIAJÔ — Sua viagem começa bem",
  description: "Passagens rodoviárias com conforto, clareza e tranquilidade.",
};

export default function Home() {
  return <ViajaApp />;
}
