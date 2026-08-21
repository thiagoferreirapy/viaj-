import { eq } from "drizzle-orm";
import { getDb } from "../../../../db";
import { operationSettings } from "../../../../db/schema";
import { requireAdmin } from "../../_lib/auth";
import { audit } from "../../_lib/audit";

const defaults={id:"main",tradeName:"VIAJÔ Viagens",cnpj:"",operationalEmail:"",minimumAdvanceMinutes:30,bookingLimit:42};
async function read(){const db=getDb();const [settings]=await db.select().from(operationSettings).where(eq(operationSettings.id,"main")).limit(1);return settings||defaults}
export async function GET(request:Request){const access=await requireAdmin(request);if("response" in access)return access.response;return Response.json({settings:await read()})}
export async function PUT(request:Request){const access=await requireAdmin(request);if("response" in access)return access.response;const data=await request.json() as typeof defaults;if(!data.tradeName?.trim()||data.operationalEmail&&!/^\S+@\S+\.\S+$/.test(data.operationalEmail))return Response.json({error:"Revise os dados da empresa."},{status:400});const value={id:"main",tradeName:data.tradeName.trim(),cnpj:data.cnpj||"",operationalEmail:data.operationalEmail||"",minimumAdvanceMinutes:Math.max(0,Number(data.minimumAdvanceMinutes)||30),bookingLimit:Math.max(1,Number(data.bookingLimit)||42),updatedAt:new Date().toISOString()};await getDb().insert(operationSettings).values(value).onConflictDoUpdate({target:operationSettings.id,set:value});await audit(request,access.user.id,"update","settings","main");return Response.json({settings:await read()})}
