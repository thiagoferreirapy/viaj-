import type { Metadata } from "next";
import { ViajaApp } from "../../viaja-app";

export const metadata:Metadata={title:"Administração — VIAJÔ",robots:{index:false,follow:false}};

export default async function AdminSectionPage({params}:{params:Promise<{section:string[]}>}){const {section}=await params;return <ViajaApp initialPath={`/admin/${section.join("/")}`}/>}
