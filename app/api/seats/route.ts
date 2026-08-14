import { eq } from "drizzle-orm";
import { getDb } from "../../../db";
import { tripSeats } from "../../../db/schema";

export async function GET(request:Request){const tripId=new URL(request.url).searchParams.get("tripId");if(!tripId)return Response.json({error:"tripId é obrigatório."},{status:400});const rows=await getDb().select({seatNumber:tripSeats.seatNumber}).from(tripSeats).where(eq(tripSeats.tripId,tripId));return Response.json({occupiedSeats:rows.map(row=>row.seatNumber)})}
