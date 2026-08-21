import { and, eq, inArray } from "drizzle-orm";
import { getD1, getDb } from "../../../db";
import { bookings, users } from "../../../db/schema";
import { currentUser, makePassword, verifyPassword } from "../_lib/auth";
import { audit } from "../_lib/audit";

export async function DELETE(request:Request){
  const user=await currentUser(request);if(!user)return Response.json({error:"Não autorizado."},{status:401});const payload=await request.json() as {password?:string};
  const [stored]=await getDb().select().from(users).where(eq(users.id,user.id)).limit(1);if(!payload.password||!await verifyPassword(payload.password,stored.passwordSalt,stored.passwordHash))return Response.json({error:"Senha incorreta."},{status:403});
  const active=await getDb().select({code:bookings.code}).from(bookings).where(and(eq(bookings.userId,user.id),inArray(bookings.status,["pending","confirmed"]))).limit(1);if(active.length)return Response.json({error:"Cancele ou conclua suas reservas ativas antes de excluir a conta."},{status:409});
  await audit(request,user.id,"anonymize","account",user.id);const now=new Date().toISOString();const anonymous=`deleted-${crypto.randomUUID()}`;const password=await makePassword(crypto.randomUUID());const d1=getD1();
  await d1.batch([d1.prepare("UPDATE booking_passengers SET name = 'Dado removido', cpf = '', birth_date = '', email = '', phone = '' WHERE booking_code IN (SELECT code FROM bookings WHERE user_id = ?)").bind(user.id),d1.prepare("DELETE FROM saved_passengers WHERE user_id = ?").bind(user.id),d1.prepare("DELETE FROM sessions WHERE user_id = ?").bind(user.id),d1.prepare("DELETE FROM auth_tokens WHERE user_id = ?").bind(user.id),d1.prepare("DELETE FROM notifications WHERE user_id = ?").bind(user.id),d1.prepare("UPDATE users SET name = 'Conta removida', cpf = ?, birth_date = '', email = ?, phone = '', password_hash = ?, password_salt = ?, role = 'customer', email_verified_at = NULL, asaas_customer_id = NULL, updated_at = ? WHERE id = ?").bind(anonymous,`${anonymous}@invalid.local`,password.hash,password.salt,now,user.id)]);
  return Response.json({ok:true},{headers:{"Set-Cookie":"viajo_session=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0"}});
}
