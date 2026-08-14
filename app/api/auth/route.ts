import { eq } from "drizzle-orm";
import { getDb } from "../../../db";
import { users } from "../../../db/schema";
import { createSession, currentUser, destroySession, digits, makePassword, normalizeEmail, publicUser, verifyPassword } from "../_lib/auth";

export async function GET(request:Request){try{const user=await currentUser(request);return user?Response.json({user:publicUser(user)}):Response.json({user:null},{status:401})}catch{return Response.json({user:null},{status:401})}}

export async function POST(request:Request){
  try{
    const payload=await request.json() as Record<string,string>;const action=payload.action;
    if(action==="register"){
      const email=normalizeEmail(payload.email||"");const cpf=digits(payload.cpf||"");const password=payload.password||"";
      if((payload.name||"").trim().length<3||!/^\S+@\S+\.\S+$/.test(email)||cpf.length!==11||password.length<6||!payload.birthDate||digits(payload.phone||"").length<10)return Response.json({error:"Preencha corretamente todos os dados."},{status:400});
      const db=getDb();const exists=await db.select({id:users.id}).from(users).where(eq(users.email,email)).limit(1);if(exists.length)return Response.json({error:"Este e-mail já está cadastrado."},{status:409});
      const id=`user-${crypto.randomUUID()}`;const now=new Date().toISOString();const passwordData=await makePassword(password);await db.insert(users).values({id,name:payload.name.trim(),cpf,birthDate:payload.birthDate,email,phone:payload.phone,passwordHash:passwordData.hash,passwordSalt:passwordData.salt,role:"customer",createdAt:now,updatedAt:now});const cookie=await createSession(id);const [user]=await db.select().from(users).where(eq(users.id,id)).limit(1);return Response.json({user:publicUser(user)},{status:201,headers:{"Set-Cookie":cookie}});
    }
    if(action==="login"){
      const email=normalizeEmail(payload.email||"");const db=getDb();const [user]=await db.select().from(users).where(eq(users.email,email)).limit(1);if(!user||!await verifyPassword(payload.password||"",user.passwordSalt,user.passwordHash))return Response.json({error:"E-mail ou senha incorretos."},{status:401});const cookie=await createSession(user.id);return Response.json({user:publicUser(user)},{headers:{"Set-Cookie":cookie}});
    }
    return Response.json({error:"Ação inválida."},{status:400});
  }catch(error){return Response.json({error:error instanceof Error?error.message:"Não foi possível acessar sua conta."},{status:500})}
}

export async function DELETE(request:Request){const cookie=await destroySession(request);return Response.json({ok:true},{headers:{"Set-Cookie":cookie}})}

export async function PUT(request:Request){
  const current=await currentUser(request);if(!current)return Response.json({error:"Não autorizado."},{status:401});const payload=await request.json() as Record<string,string>;const email=normalizeEmail(payload.email||current.email);if(!/^\S+@\S+\.\S+$/.test(email)||digits(payload.cpf||current.cpf).length!==11)return Response.json({error:"Dados inválidos."},{status:400});const now=new Date().toISOString();await getDb().update(users).set({name:(payload.name||current.name).trim(),cpf:digits(payload.cpf||current.cpf),birthDate:payload.birthDate||current.birthDate,email,phone:payload.phone||current.phone,updatedAt:now}).where(eq(users.id,current.id));const [user]=await getDb().select().from(users).where(eq(users.id,current.id)).limit(1);return Response.json({user:publicUser(user)});
}
