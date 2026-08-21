import { getDb } from "../../../db";
import { auditLogs, notifications } from "../../../db/schema";
import { sha256 } from "./auth";

export async function audit(request:Request,actorUserId:string|null,action:string,entityType:string,entityId?:string,metadata:Record<string,unknown>={}){
  const ip=request.headers.get("cf-connecting-ip")||request.headers.get("x-forwarded-for")||"local";
  await getDb().insert(auditLogs).values({id:`audit-${crypto.randomUUID()}`,actorUserId,action,entityType,entityId:entityId||null,metadata:JSON.stringify(metadata),ipHash:await sha256(ip),createdAt:new Date().toISOString()});
}

export async function notify(userId:string,type:string,title:string,message:string){await getDb().insert(notifications).values({id:`notification-${crypto.randomUUID()}`,userId,type,title,message,createdAt:new Date().toISOString()})}
