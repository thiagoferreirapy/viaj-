import { desc } from "drizzle-orm";
import { getDb } from "../../../../db";
import { auditLogs } from "../../../../db/schema";
import { requireAdmin } from "../../_lib/auth";

export async function GET(request:Request){const access=await requireAdmin(request);if("response" in access)return access.response;const rows=await getDb().select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(250);return Response.json({logs:rows.map(row=>({...row,metadata:JSON.parse(row.metadata||"{}")}))},{headers:{"Cache-Control":"no-store"}})}
