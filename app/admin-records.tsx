"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarDays, LoaderCircle, Search } from "lucide-react";
import { money } from "./data";

type BookingRow={code:string;userName:string;origin:string;destination:string;date:string;departure:string;paymentMethod:string;paymentStatus:string;status:string;total:number;seats:number[]};
type CustomerRow={id:string;name:string;email:string;createdAt:string;trips:number;total:number;lastTrip:string|null};
type AdminRecords={bookings:BookingRow[];customers:CustomerRow[]};
const date=(value:string|null)=>value?new Intl.DateTimeFormat("pt-BR",{day:"2-digit",month:"short",year:"numeric"}).format(new Date(value.includes("T")?value:`${value}T12:00:00`)):"—";
const status=(value:string)=><span className={`admin-status status-${value.toLowerCase()}`}>{value}</span>;

export function AdminRecordsPage({type}:{type:"bookings"|"customers"}){
  const [records,setRecords]=useState<AdminRecords>({bookings:[],customers:[]});
  const [query,setQuery]=useState("");
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const load=useCallback(async()=>{
    setLoading(true);setError("");
    try{
      const response=await fetch("/api/admin/data",{cache:"no-store"});
      const data=await response.json() as Partial<AdminRecords>&{error?:string};
      if(!response.ok)throw new Error(data.error||"Não foi possível carregar os dados.");
      setRecords({bookings:Array.isArray(data.bookings)?data.bookings:[],customers:Array.isArray(data.customers)?data.customers:[]});
    }catch(loadError){setError(loadError instanceof Error?loadError.message:"Não foi possível carregar os dados.")}
    finally{setLoading(false)}
  },[]);
  useEffect(()=>{void load()},[load]);
  const normalizedQuery=query.trim().toLocaleLowerCase("pt-BR");
  const bookingRows=records.bookings.filter(item=>`${item.code} ${item.userName} ${item.origin} ${item.destination}`.toLocaleLowerCase("pt-BR").includes(normalizedQuery));
  const customerRows=records.customers.filter(item=>`${item.name} ${item.email}`.toLocaleLowerCase("pt-BR").includes(normalizedQuery));
  const rows=type==="bookings"?bookingRows:customerRows;
  return <div className="admin-page">
    <div className="admin-page-intro compact"><div><span className="admin-kicker">{type==="bookings"?"VENDAS E BILHETES":"BASE DE CLIENTES"}</span><h2>{type==="bookings"?"Reservas":"Passageiros"}</h2><p>{type==="bookings"?"Dados reais das compras realizadas no aplicativo.":"Clientes cadastrados e histórico consolidado de viagens."}</p></div></div>
    <div className="admin-toolbar"><label><Search/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder={type==="bookings"?"Buscar reserva, passageiro ou rota...":"Buscar nome ou e-mail..."}/></label><button disabled={loading} onClick={()=>void load()}><CalendarDays/> {loading?"Atualizando...":"Atualizar dados"}</button></div>
    <div className="admin-table-card">
      <table><thead><tr>{(type==="bookings"?["Reserva","Passageiro","Rota","Embarque","Assentos","Pagamento","Valor","Status"]:["Passageiro","E-mail","Cadastro","Viagens","Última compra","Total gasto"]).map(item=><th key={item}>{item}</th>)}</tr></thead>{!loading&&!error&&<tbody>{type==="bookings"?bookingRows.map(item=><tr key={item.code}><td><strong>{item.code}</strong></td><td><strong>{item.userName}</strong></td><td><strong>{item.origin.split(",")[0]} → {item.destination.split(",")[0]}</strong></td><td><strong>{date(item.date)}</strong><small>{item.departure}</small></td><td><strong>{item.seats.length?item.seats.join(", "):"—"}</strong></td><td><strong>{item.paymentMethod.toUpperCase()}</strong><small>{item.paymentStatus==="paid"?"Aprovado":item.paymentStatus}</small></td><td><strong>{money(item.total)}</strong></td><td>{status(item.status==="confirmed"?"Confirmada":item.status)}</td></tr>):customerRows.map(item=><tr key={item.id}><td><strong>{item.name}</strong></td><td><strong>{item.email}</strong></td><td><strong>{date(item.createdAt)}</strong></td><td><strong>{item.trips}</strong></td><td><strong>{date(item.lastTrip)}</strong></td><td><strong>{money(item.total)}</strong></td></tr>)}</tbody>}</table>
      {loading&&<div className="admin-empty admin-records-loading" role="status"><LoaderCircle/><strong>Carregando {type==="bookings"?"reservas":"passageiros"}...</strong><small>Buscando os dados mais recentes.</small></div>}
      {!loading&&error&&<div className="admin-empty" role="alert"><CalendarDays/><strong>Não foi possível carregar os dados.</strong><small>{error}</small><button onClick={()=>void load()}>Tentar novamente</button></div>}
      {!loading&&!error&&!rows.length&&<div className="admin-empty"><Search/><strong>{query?"Nenhum resultado encontrado.":"Nenhum registro encontrado."}</strong><small>{query?"Tente buscar por outro termo.":"Os novos registros aparecerão aqui automaticamente."}</small></div>}
    </div>
  </div>;
}
