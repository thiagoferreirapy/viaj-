import { getRuntimeEnv } from "../../../db";

type AuthEmail={to:string;subject:string;text:string;idempotencyKey:string};

export async function sendAuthEmail(message:AuthEmail){
  const env=getRuntimeEnv();
  const apiKey=String(env.RESEND_API_KEY||"").trim();
  const from=String(env.VIAJO_EMAIL_FROM||"").trim();
  if(!apiKey||!from)return{configured:false,sent:false};
  const response=await fetch("https://api.resend.com/emails",{
    method:"POST",
    headers:{Authorization:`Bearer ${apiKey}`,"Content-Type":"application/json","User-Agent":"VIAJO/1.0","Idempotency-Key":message.idempotencyKey},
    body:JSON.stringify({from,to:[message.to],subject:message.subject,text:message.text}),
  });
  return{configured:true,sent:response.ok};
}

export function publicAuthUrl(request:Request,path:string){
  const configured=String(getRuntimeEnv().VIAJO_PUBLIC_URL||"").trim();
  return new URL(path,configured||request.url).toString();
}

export function showLocalAuthLinks(){return String(getRuntimeEnv().VIAJO_SHOW_AUTH_LINKS||"")==="true"}
