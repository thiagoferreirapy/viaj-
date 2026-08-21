import { desc, eq } from "drizzle-orm";
import { getDb } from "../../../../db";
import { sessions } from "../../../../db/schema";
import { currentUser, revokeUserSessions } from "../../_lib/auth";
import { audit } from "../../_lib/audit";

export async function GET(request:Request){const user=await currentUser(request);if(!user)return Response.json({error:"Não autorizado."},{status:401});const rows=await getDb().select({createdAt:sessions.createdAt,expiresAt:sessions.expiresAt}).from(sessions).where(eq(sessions.userId,user.id)).orderBy(desc(sessions.createdAt));return Response.json({sessions:rows},{headers:{"Cache-Control":"no-store"}})}
export async function DELETE(request:Request){const user=await currentUser(request);if(!user)return Response.json({error:"Não autorizado."},{status:401});await revokeUserSessions(user.id);await audit(request,user.id,"revoke_all","session",user.id);return Response.json({ok:true},{headers:{"Set-Cookie":"viajo_session=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0"}})}
