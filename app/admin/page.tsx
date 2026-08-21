import type { Metadata } from "next";
import { ViajaApp } from "../viaja-app";

export const metadata:Metadata={
  title:"Administração — VIAJÔ",
  description:"Acesso restrito à equipe administrativa da VIAJÔ.",
  robots:{index:false,follow:false},
};

export default function AdminPage(){return <ViajaApp initialPath="/admin"/>}
