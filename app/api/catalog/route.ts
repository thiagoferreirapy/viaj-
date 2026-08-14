import { eq } from "drizzle-orm";
import { getDb } from "../../../db";
import { ensureSeedData } from "../../../db/seed";
import { buses, routes, tripSeats, trips } from "../../../db/schema";

export async function GET(){
  try{
    await ensureSeedData();
    const db=getDb();
    const rows=await db.select({id:trips.id,date:trips.date,departure:trips.departure,arrival:trips.arrival,duration:routes.duration,category:buses.category,priceCents:trips.priceCents,origin:routes.origin,destination:routes.destination,originTerminal:routes.originTerminal,destinationTerminal:routes.destinationTerminal,busId:buses.id,busPlate:buses.plate,busModel:buses.model,seats:buses.seats,amenities:buses.amenities,status:trips.status}).from(trips).innerJoin(routes,eq(trips.routeId,routes.id)).innerJoin(buses,eq(trips.busId,buses.id));
    const seats=await db.select({tripId:tripSeats.tripId,seatNumber:tripSeats.seatNumber}).from(tripSeats);
    const occupied=new Map<string,number[]>();for(const seat of seats)occupied.set(seat.tripId,[...(occupied.get(seat.tripId)||[]),seat.seatNumber]);
    return Response.json({trips:rows.map(row=>({...row,price:row.priceCents/100,amenities:JSON.parse(row.amenities||"[]"),occupiedSeats:occupied.get(row.id)||[],available:Math.max(0,row.seats-(occupied.get(row.id)?.length||0))}))});
  }catch(error){return Response.json({error:error instanceof Error?error.message:"Não foi possível carregar as viagens."},{status:500})}
}
