"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Eye } from "lucide-react";

type Log={id:string;action:string;entityType:string;entityId:string|null;actorUserId:string|null;createdAt:string};

export function AuditPage(){
  const [logs,setLogs]=useState<Log[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState("");
  useEffect(()=>{fetch("/api/admin/audit",{cache:"no-store"}).then(async response=>{const data=await response.json();if(!response.ok)throw new Error(data.error);setLogs(data.logs||[])}).catch(reason=>setError(reason instanceof Error?reason.message:"Falha ao carregar auditoria.")).finally(()=>setLoading(false))},[]);
  return <div className="admin-page"><div className="admin-page-intro compact"><div><span className="admin-kicker">SEGURANÇA E CONFORMIDADE</span><h2>Trilha de auditoria</h2><p>Alterações sensíveis realizadas por administradores e clientes.</p></div></div><div className="admin-table-card"><table><thead><tr><th>Data</th><th>Ação</th><th>Entidade</th><th>Registro</th><th>Responsável</th></tr></thead><tbody>{logs.map(item=><tr key={item.id}><td><strong>{new Date(item.createdAt).toLocaleString("pt-BR")}</strong></td><td><span className="admin-status">{item.action}</span></td><td>{item.entityType}</td><td>{item.entityId||"—"}</td><td>{item.actorUserId||"Sistema"}</td></tr>)}</tbody></table>{loading&&<div className="admin-empty admin-records-loading"><CalendarDays/><strong>Carregando auditoria...</strong></div>}{error&&<div className="admin-empty" role="alert"><Eye/><strong>{error}</strong></div>}{!loading&&!error&&!logs.length&&<div className="admin-empty"><Eye/><strong>Nenhum evento registrado.</strong></div>}</div></div>
}
