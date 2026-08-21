import { eq } from "drizzle-orm";
import { getDb } from "../../../db";
import { users } from "../../../db/schema";
import { clearLoginFailures, consumeAuthToken, createSession, currentUser, destroySession, digits, issueAuthToken, loginAllowed, makePassword, normalizeEmail, publicUser, recordLoginFailure, revokeUserSessions, sha256, verifyPassword } from "../_lib/auth";
import { publicAuthUrl, sendAuthEmail, showLocalAuthLinks } from "../_lib/email";

const json=(data:unknown,status=200,headers?:HeadersInit)=>Response.json(data,{status,headers:{"Cache-Control":"no-store",...headers}});
const exposedLink=(url:string)=>showLocalAuthLinks()?url:undefined;
async function sendVerification(request:Request,user:{id:string;email:string}){const token=await issueAuthToken(user.id,"verify_email",1440);const url=publicAuthUrl(request,`/verify-email?token=${encodeURIComponent(token)}`);await sendAuthEmail({to:user.email,subject:"Confirme seu e-mail na VIAJÔ",text:`Confirme seu e-mail acessando: ${url}\n\nEste link expira em 24 horas.`,idempotencyKey:`verify-${user.id}-${(await sha256(token)).slice(0,16)}`});return{url}}
async function sendReset(request:Request,user:{id:string;email:string}){const token=await issueAuthToken(user.id,"reset_password",30);const url=publicAuthUrl(request,`/reset-password?token=${encodeURIComponent(token)}`);const delivery=await sendAuthEmail({to:user.email,subject:"Recupere sua senha da VIAJÔ",text:`Crie uma nova senha acessando: ${url}\n\nEste link expira em 30 minutos. Se você não pediu a troca, ignore esta mensagem.`,idempotencyKey:`reset-${user.id}-${Date.now()}`});return{url,delivery}}

export async function GET(request:Request){try{const user=await currentUser(request);return user?json({user:publicUser(user)}):json({user:null},401)}catch{return json({user:null},401)}}

export async function POST(request:Request){
  try{
    const payload=await request.json() as Record<string,string>;const action=payload.action;
    if(action==="register"){
      const email=normalizeEmail(payload.email||"");const cpf=digits(payload.cpf||"");const password=payload.password||"";
      if((payload.name||"").trim().length<3||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||cpf.length!==11||password.length<8||!payload.birthDate||digits(payload.phone||"").length<10)return json({error:"Preencha corretamente todos os dados. A senha deve ter pelo menos 8 caracteres."},400);
      const db=getDb();const [existing]=await db.select({id:users.id}).from(users).where(eq(users.email,email)).limit(1);if(existing)return json({error:"Este e-mail já está cadastrado."},409);
      const id=`user-${crypto.randomUUID()}`;const now=new Date().toISOString();const passwordData=await makePassword(password);
      await db.insert(users).values({id,name:payload.name.trim(),cpf,birthDate:payload.birthDate,email,phone:payload.phone,passwordHash:passwordData.hash,passwordSalt:passwordData.salt,role:"customer",emailVerifiedAt:null,createdAt:now,updatedAt:now});
      const {url}=await sendVerification(request,{id,email});const verificationUrl=exposedLink(url);
      return json({ok:true,message:"Conta criada. Verifique seu e-mail antes de entrar.",...(verificationUrl?{verificationUrl}:{})},201);
    }
    if(action==="requestEmailVerification"){
      const email=normalizeEmail(payload.email||"");const [user]=await getDb().select({id:users.id,email:users.email,emailVerifiedAt:users.emailVerifiedAt}).from(users).where(eq(users.email,email)).limit(1);let verificationUrl:string|undefined;
      if(user&&!user.emailVerifiedAt){const result=await sendVerification(request,user);verificationUrl=exposedLink(result.url)}
      return json({ok:true,message:"Se a conta precisar de confirmação, enviaremos um novo link.",...(verificationUrl?{verificationUrl}:{})});
    }
    if(action==="verifyEmail"){
      const record=await consumeAuthToken(payload.token||"","verify_email");if(!record)return json({error:"Link de verificação inválido ou expirado."},400);
      const now=new Date().toISOString();await getDb().update(users).set({emailVerifiedAt:now,updatedAt:now}).where(eq(users.id,record.userId));return json({ok:true});
    }
    if(action==="login"){
      const email=normalizeEmail(payload.email||"");const gate=await loginAllowed(request,email,"customer");if(!gate.allowed)return json({error:"Muitas tentativas. Tente novamente após alguns minutos.",retryAt:gate.retryAt},429);
      const [user]=await getDb().select().from(users).where(eq(users.email,email)).limit(1);
      if(!user||!await verifyPassword(payload.password||"",user.passwordSalt,user.passwordHash)){await recordLoginFailure(gate.key);return json({error:"E-mail ou senha incorretos."},401)}
      if(user.role==="admin")return json({error:"Contas administrativas devem entrar pela área /admin."},403);
      if(!user.emailVerifiedAt)return json({error:"Verifique seu e-mail antes de entrar.",needsVerification:true},403);
      await clearLoginFailures(gate.key);const cookie=await createSession(user.id,"customer");return json({user:publicUser(user)},200,{"Set-Cookie":cookie});
    }
    if(action==="requestPasswordReset"){
      const email=normalizeEmail(payload.email||"");const [user]=await getDb().select({id:users.id,email:users.email}).from(users).where(eq(users.email,email)).limit(1);let resetUrl:string|undefined;
      if(user){const result=await sendReset(request,user);resetUrl=exposedLink(result.url)}
      return json({ok:true,message:"Se o e-mail estiver cadastrado, enviaremos as instruções.",...(resetUrl?{resetUrl}:{})});
    }
    if(action==="resetPassword"){
      if((payload.password||"").length<8)return json({error:"A nova senha deve ter pelo menos 8 caracteres."},400);
      const record=await consumeAuthToken(payload.token||"","reset_password");if(!record)return json({error:"Link de recuperação inválido ou expirado."},400);
      const password=await makePassword(payload.password);await getDb().update(users).set({passwordHash:password.hash,passwordSalt:password.salt,updatedAt:new Date().toISOString()}).where(eq(users.id,record.userId));await revokeUserSessions(record.userId);return json({ok:true});
    }
    return json({error:"Ação inválida."},400);
  }catch(error){return json({error:error instanceof Error?error.message:"Não foi possível acessar sua conta."},500)}
}

export async function DELETE(request:Request){const cookie=await destroySession(request,"customer");return json({ok:true},200,{"Set-Cookie":cookie})}

export async function PUT(request:Request){
  try{const current=await currentUser(request);if(!current)return json({error:"Não autorizado."},401);const payload=await request.json() as Record<string,string>;const db=getDb();
    if(payload.currentPassword||payload.newPassword){const [stored]=await db.select().from(users).where(eq(users.id,current.id)).limit(1);if(!payload.currentPassword||!await verifyPassword(payload.currentPassword,stored.passwordSalt,stored.passwordHash))return json({error:"Senha atual incorreta."},400);if((payload.newPassword||"").length<8)return json({error:"A nova senha deve ter pelo menos 8 caracteres."},400);const password=await makePassword(payload.newPassword);await db.update(users).set({passwordHash:password.hash,passwordSalt:password.salt,updatedAt:new Date().toISOString()}).where(eq(users.id,current.id));await revokeUserSessions(current.id);const cookie=await createSession(current.id,"customer");return json({ok:true},200,{"Set-Cookie":cookie})}
    const email=normalizeEmail(payload.email||current.email);if(!/^\S+@\S+\.\S+$/.test(email)||digits(payload.cpf||current.cpf).length!==11||(payload.name||current.name).trim().length<3)return json({error:"Dados inválidos."},400);const now=new Date().toISOString();const emailChanged=email!==current.email;await db.update(users).set({name:(payload.name||current.name).trim(),cpf:digits(payload.cpf||current.cpf),birthDate:payload.birthDate||current.birthDate,email,phone:payload.phone||current.phone,emailVerifiedAt:emailChanged?null:current.emailVerifiedAt,updatedAt:now}).where(eq(users.id,current.id));if(emailChanged){await revokeUserSessions(current.id);await sendVerification(request,{id:current.id,email})}const [user]=await db.select().from(users).where(eq(users.id,current.id)).limit(1);return json({user:publicUser(user),emailVerificationRequired:emailChanged});
  }catch(error){return json({error:error instanceof Error?error.message:"Não foi possível salvar as alterações."},409)}
}
