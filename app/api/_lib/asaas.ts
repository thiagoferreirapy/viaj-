import { eq } from "drizzle-orm";
import { getDb, getRuntimeEnv } from "../../../db";
import { users } from "../../../db/schema";

type RuntimeConfig={ASAAS_API_KEY?:string;ASAAS_ENVIRONMENT?:string;ASAAS_WEBHOOK_TOKEN?:string};
type AsaasCustomer={id:string};
type AsaasList<T>={data:T[]};
type AsaasPayment={id:string;status:string;invoiceUrl?:string;bankSlipUrl?:string};
type PixQrCode={encodedImage:string;payload:string;expirationDate:string};
const config=()=>getRuntimeEnv() as RuntimeConfig;
export const asaasEnabled=()=>Boolean(config().ASAAS_API_KEY);
export const asaasWebhookToken=()=>config().ASAAS_WEBHOOK_TOKEN||"";
const baseUrl=()=>config().ASAAS_ENVIRONMENT==="production"?"https://api.asaas.com/v3":"https://api-sandbox.asaas.com/v3";

async function request<T>(path:string,init:RequestInit={}){
  const apiKey=config().ASAAS_API_KEY;
  if(!apiKey)throw new Error("Integração Asaas não configurada.");
  const response=await fetch(`${baseUrl()}${path}`,{...init,headers:{"Content-Type":"application/json","User-Agent":"VIAJO/1.0 (Cloudflare Workers)",access_token:apiKey,...init.headers}});
  const data=await response.json() as T&{errors?:Array<{description?:string}>};
  if(!response.ok)throw new Error(data.errors?.map(item=>item.description).filter(Boolean).join(" ")||`Asaas respondeu com HTTP ${response.status}.`);
  return data;
}

export async function ensureAsaasCustomer(user:{id:string;name:string;cpf:string;email:string;phone:string;asaasCustomerId:string|null}){
  if(user.asaasCustomerId)return user.asaasCustomerId;
  const document=user.cpf.replace(/\D/g,"");const existing=await request<AsaasList<AsaasCustomer>>(`/customers?cpfCnpj=${encodeURIComponent(document)}&limit=1`);
  const customer=existing.data[0]||await request<AsaasCustomer>("/customers",{method:"POST",body:JSON.stringify({name:user.name,cpfCnpj:document,email:user.email,mobilePhone:user.phone.replace(/\D/g,""),externalReference:user.id,notificationDisabled:false})});
  await getDb().update(users).set({asaasCustomerId:customer.id,updatedAt:new Date().toISOString()}).where(eq(users.id,user.id));
  return customer.id;
}

export async function createAsaasPayment(input:{customer:string;bookingCode:string;value:number;method:"pix"|"card"}){
  const today=new Date();const dueDate=`${today.getUTCFullYear()}-${String(today.getUTCMonth()+1).padStart(2,"0")}-${String(today.getUTCDate()).padStart(2,"0")}`;
  const payment=await request<AsaasPayment>("/payments",{method:"POST",body:JSON.stringify({customer:input.customer,billingType:input.method==="pix"?"PIX":"UNDEFINED",value:input.value,dueDate,description:`Reserva VIAJÔ ${input.bookingCode}`,externalReference:input.bookingCode})});
  const pix=input.method==="pix"?await request<PixQrCode>(`/payments/${encodeURIComponent(payment.id)}/pixQrCode`):null;
  return{providerPaymentId:payment.id,invoiceUrl:payment.invoiceUrl||payment.bankSlipUrl||null,pixPayload:pix?.payload||null,pixEncodedImage:pix?.encodedImage||null,pixExpirationDate:pix?.expirationDate||null,status:payment.status};
}

export async function refundAsaasPayment(paymentId:string){
  return request<{id:string;status:string}>(`/payments/${encodeURIComponent(paymentId)}/refund`,{method:"POST",body:"{}"});
}
