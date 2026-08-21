import { eq } from "drizzle-orm";
import { getDb } from "../../../../db";
import { users } from "../../../../db/schema";
import { clearLoginFailures, createSession, currentAdmin, destroySession, loginAllowed, normalizeEmail, publicUser, recordLoginFailure, verifyPassword } from "../../_lib/auth";
import { audit } from "../../_lib/audit";

const json=(data:unknown,status=200,headers?:HeadersInit)=>Response.json(data,{status,headers:{"Cache-Control":"no-store",...headers}});

export async function GET(request:Request){const user=await currentAdmin(request);return user?.role==="admin"?json({user:publicUser(user)}):json({user:null},401)}

export async function POST(request:Request){
  try{const payload=await request.json() as {email?:string;password?:string};const email=normalizeEmail(payload.email||"");const gate=await loginAllowed(request,email,"admin");if(!gate.allowed)return json({error:"Muitas tentativas. Tente novamente após alguns minutos.",retryAt:gate.retryAt},429);
    const [user]=await getDb().select().from(users).where(eq(users.email,email)).limit(1);
    if(!user||user.role!=="admin"||!user.emailVerifiedAt||!await verifyPassword(payload.password||"",user.passwordSalt,user.passwordHash)){await recordLoginFailure(gate.key);return json({error:"Credenciais administrativas inválidas."},401)}
    await clearLoginFailures(gate.key);const cookie=await createSession(user.id,"admin");await audit(request,user.id,"login","admin_session",user.id);return json({user:publicUser(user)},200,{"Set-Cookie":cookie});
  }catch{return json({error:"Não foi possível acessar a área administrativa."},500)}
}

export async function DELETE(request:Request){const cookie=await destroySession(request,"admin");return json({ok:true},200,{"Set-Cookie":cookie})}
