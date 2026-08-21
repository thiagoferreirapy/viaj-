import { eq } from "drizzle-orm";
import { getDb } from "../../../../db";
import { users } from "../../../../db/schema";
import { normalizeEmail, requireAdmin, revokeUserSessions } from "../../_lib/auth";
import { audit } from "../../_lib/audit";

export async function GET(request:Request){const access=await requireAdmin(request);if("response" in access)return access.response;const rows=await getDb().select({id:users.id,name:users.name,email:users.email,role:users.role,emailVerifiedAt:users.emailVerifiedAt,createdAt:users.createdAt}).from(users);return Response.json({users:rows},{headers:{"Cache-Control":"no-store"}})}

export async function PUT(request:Request){
  const access=await requireAdmin(request);if("response" in access)return access.response;
  const payload=await request.json() as {email?:string;role?:"customer"|"admin"};const email=normalizeEmail(payload.email||"");if(!email||(payload.role!=="customer"&&payload.role!=="admin"))return Response.json({error:"Dados inválidos."},{status:400});
  const [target]=await getDb().select().from(users).where(eq(users.email,email)).limit(1);if(!target)return Response.json({error:"Usuário não encontrado."},{status:404});if(payload.role==="admin"&&!target.emailVerifiedAt)return Response.json({error:"O e-mail do usuário precisa estar verificado antes da promoção."},{status:409});if(target.id===access.user.id&&payload.role!=="admin")return Response.json({error:"Você não pode revogar seu próprio acesso."},{status:409});
  await getDb().update(users).set({role:payload.role,updatedAt:new Date().toISOString()}).where(eq(users.id,target.id));await revokeUserSessions(target.id);await audit(request,access.user.id,payload.role==="admin"?"promote":"revoke_admin","user",target.id,{targetEmail:target.email});return Response.json({ok:true});
}
