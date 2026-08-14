"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, X } from "lucide-react";

type PassengerDraft={name:string;cpf:string;birthDate:string;email:string;phone:string};
type StoredPassenger=PassengerDraft&{id:string};
const empty:PassengerDraft={name:"",cpf:"",birthDate:"",email:"",phone:""};
const digits=(value:string)=>value.replace(/\D/g,"");
const cpf=(value:string)=>digits(value).slice(0,11).replace(/(\d{3})(\d)/,"$1.$2").replace(/(\d{3})(\d)/,"$1.$2").replace(/(\d{3})(\d{1,2})$/,"$1-$2");
const phone=(value:string)=>digits(value).slice(0,11).replace(/^(\d{2})(\d)/,"($1) $2").replace(/(\d{5})(\d)/,"$1-$2");
const navigate=(path:string)=>{window.history.pushState({},"",path);window.dispatchEvent(new PopStateEvent("popstate"));window.scrollTo(0,0)};

export function BackendPassengersPage(){
  const [people,setPeople]=useState<StoredPassenger[]>([]);const [editing,setEditing]=useState<string|"new"|null>(null);const [draft,setDraft]=useState<PassengerDraft>({...empty});const [message,setMessage]=useState("");
  const load=()=>fetch("/api/passengers").then(response=>response.json()).then(data=>setPeople(data.passengers||[]));useEffect(()=>{void load()},[]);
  const open=(target:StoredPassenger|"new")=>{setEditing(target==="new"?"new":target.id);setDraft(target==="new"?{...empty}:target);setMessage("")};
  const save=async()=>{if(draft.name.trim().length<3||digits(draft.cpf).length!==11){setMessage("Informe nome e CPF válidos.");return}const response=await fetch("/api/passengers",{method:editing==="new"?"POST":"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(editing==="new"?draft:{...draft,id:editing})});const result=await response.json();if(!response.ok){setMessage(result.error||"Não foi possível salvar.");return}await load();setEditing(null);setMessage("Passageiro salvo no seu perfil.")};
  const remove=async(id:string)=>{if(!confirm("Remover este passageiro salvo?"))return;await fetch(`/api/passengers?id=${encodeURIComponent(id)}`,{method:"DELETE"});await load()};
  return <main className="page"><div className="shell narrow simple-page"><button className="back" onClick={()=>navigate("/profile")}><ArrowLeft/> Perfil</button><span className="eyebrow">Facilite a próxima compra</span><h1>Passageiros</h1>{people.map(person=><div className="passenger-row" key={person.id}><div><strong>{person.name}</strong><span>CPF {person.cpf.replace(/\d(?=\d{2})/g,"•")}</span></div><button onClick={()=>open(person)}>Editar</button><button aria-label={`Remover ${person.name}`} onClick={()=>remove(person.id)}><X/></button></div>)}{editing!==null?<section className="form-section saved-passenger-editor"><h2>{editing==="new"?"Novo passageiro":"Editar passageiro"}</h2><div className="fields"><label className="wide">Nome completo<input value={draft.name} onChange={event=>setDraft({...draft,name:event.target.value})}/></label><label>CPF<input value={draft.cpf} onChange={event=>setDraft({...draft,cpf:cpf(event.target.value)})}/></label><label>Data de nascimento<input type="date" value={draft.birthDate} onChange={event=>setDraft({...draft,birthDate:event.target.value})}/></label><label>E-mail<input type="email" value={draft.email} onChange={event=>setDraft({...draft,email:event.target.value})}/></label><label>Telefone<input value={draft.phone} onChange={event=>setDraft({...draft,phone:phone(event.target.value)})}/></label></div><div className="editor-actions"><button className="secondary" onClick={()=>setEditing(null)}>Cancelar</button><button className="primary" onClick={save}>Salvar passageiro</button></div></section>:<button className="primary add-person" onClick={()=>open("new")}>Adicionar passageiro</button>}{message&&<p className="action-feedback" role="status">{message}</p>}</div></main>
}
