import { and, desc, eq, isNull } from "drizzle-orm";
import { getDb } from "../../../db";
import { notifications } from "../../../db/schema";
import { currentUser } from "../_lib/auth";

export async function GET(request:Request){const user=await currentUser(request);if(!user)return Response.json({error:"Não autorizado."},{status:401});const rows=await getDb().select().from(notifications).where(eq(notifications.userId,user.id)).orderBy(desc(notifications.createdAt));return Response.json({notifications:rows,unread:rows.filter(item=>!item.readAt).length},{headers:{"Cache-Control":"no-store"}})}
export async function PUT(request:Request){const user=await currentUser(request);if(!user)return Response.json({error:"Não autorizado."},{status:401});await getDb().update(notifications).set({readAt:new Date().toISOString()}).where(and(eq(notifications.userId,user.id),isNull(notifications.readAt)));return Response.json({ok:true})}
