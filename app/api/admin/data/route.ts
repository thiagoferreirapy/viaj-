import { and, eq, isNull, notInArray } from "drizzle-orm";
import { getDb } from "../../../../db";
import { ensureSeedData } from "../../../../db/seed";
import { bookingPassengers, bookings, buses, routes, tripSeats, trips, users } from "../../../../db/schema";
import { requireAdmin } from "../../_lib/auth";
import { audit } from "../../_lib/audit";

async function adminData(){
  await ensureSeedData();const db=getDb();
  const [routeRows,busRows,tripRows,seatRows,bookingRows,passengerRows,userRows]=await Promise.all([db.select().from(routes),db.select().from(buses),db.select().from(trips),db.select({tripId:tripSeats.tripId}).from(tripSeats),db.select({code:bookings.code,userId:bookings.userId,tripId:bookings.tripId,paymentMethod:bookings.paymentMethod,paymentStatus:bookings.paymentStatus,status:bookings.status,totalCents:bookings.totalCents,createdAt:bookings.createdAt,userName:users.name,date:trips.date,departure:trips.departure,origin:routes.origin,destination:routes.destination}).from(bookings).innerJoin(users,eq(bookings.userId,users.id)).innerJoin(trips,eq(bookings.tripId,trips.id)).innerJoin(routes,eq(trips.routeId,routes.id)),db.select().from(bookingPassengers),db.select({id:users.id,name:users.name,email:users.email,createdAt:users.createdAt}).from(users)]);
  const sold=new Map<string,number>();for(const seat of seatRows)sold.set(seat.tripId,(sold.get(seat.tripId)||0)+1);
  const customerBookings=new Map<string,typeof bookingRows>();for(const booking of bookingRows)customerBookings.set(booking.userId,[...(customerBookings.get(booking.userId)||[]),booking]);
  return{routes:routeRows,buses:busRows.map(item=>({...item,amenities:JSON.parse(item.amenities||"[]")})),trips:tripRows.map(item=>({...item,price:item.priceCents/100,sold:sold.get(item.id)||0})),bookings:bookingRows.map(item=>({...item,total:item.totalCents/100,seats:passengerRows.filter(person=>person.bookingCode===item.code).map(person=>person.seatNumber)})),customers:userRows.map(item=>{const records=customerBookings.get(item.id)||[];const paid=records.filter(record=>record.paymentStatus==="paid");return{...item,trips:paid.length,total:paid.reduce((sum,record)=>sum+record.totalCents,0)/100,lastTrip:paid.sort((a,b)=>b.createdAt.localeCompare(a.createdAt))[0]?.createdAt||null}})};
}

export async function GET(request:Request){try{const access=await requireAdmin(request);if("response" in access)return access.response;return Response.json(await adminData())}catch(error){return Response.json({error:error instanceof Error?error.message:"Falha ao carregar o painel."},{status:500})}}

export async function PUT(request:Request){
  try{
    const access=await requireAdmin(request);if("response" in access)return access.response;
    const payload=await request.json() as {entity?:"routes"|"buses"|"trips";records?:Array<Record<string,unknown>>};if(!payload.entity||!Array.isArray(payload.records))return Response.json({error:"Coleção inválida."},{status:400});
    const db=getDb();const now=new Date().toISOString();const ids=payload.records.map(item=>String(item.id));
    if(payload.entity==="routes"){
      for(const raw of payload.records){const item=raw as any;await db.insert(routes).values({id:item.id,origin:item.origin,destination:item.destination,originTerminal:item.originTerminal,destinationTerminal:item.destinationTerminal,duration:item.duration,distance:item.distance,status:item.status,createdAt:item.createdAt||now,updatedAt:now}).onConflictDoUpdate({target:routes.id,set:{origin:item.origin,destination:item.destination,originTerminal:item.originTerminal,destinationTerminal:item.destinationTerminal,duration:item.duration,distance:item.distance,status:item.status,updatedAt:now}})}
      if(ids.length)await db.delete(routes).where(notInArray(routes.id,ids));
    }
    if(payload.entity==="buses"){
      for(const raw of payload.records){const item=raw as any;const amenities=JSON.stringify(item.amenities||[]);await db.insert(buses).values({id:item.id,plate:item.plate,model:item.model,category:item.category,seats:Number(item.seats),year:Number(item.year),status:item.status,description:item.description||"",amenities,createdAt:item.createdAt||now,updatedAt:now}).onConflictDoUpdate({target:buses.id,set:{plate:item.plate,model:item.model,category:item.category,seats:Number(item.seats),year:Number(item.year),status:item.status,description:item.description||"",amenities,updatedAt:now}})}
      if(ids.length)await db.delete(buses).where(notInArray(buses.id,ids));
    }
    if(payload.entity==="trips"){
      for(const raw of payload.records){
        const item=raw as any;
        await db.insert(trips).values({id:item.id,routeId:item.routeId,date:item.date,departure:item.departure,arrival:item.arrival,busId:item.busId,driver:item.driver,priceCents:Math.round(Number(item.price)*100),status:item.status,createdAt:item.createdAt||now,updatedAt:now}).onConflictDoUpdate({target:trips.id,set:{routeId:item.routeId,date:item.date,departure:item.departure,arrival:item.arrival,busId:item.busId,driver:item.driver,priceCents:Math.round(Number(item.price)*100),status:item.status,updatedAt:now}});
        const assigned=await db.select({seat:tripSeats.seatNumber,bookingCode:tripSeats.bookingCode}).from(tripSeats).where(eq(tripSeats.tripId,item.id));
        const [vehicle]=await db.select({seats:buses.seats}).from(buses).where(eq(buses.id,item.busId)).limit(1);
        const desired=Math.max(assigned.filter(seat=>seat.bookingCode).length,Math.min(vehicle?.seats||42,Number(item.sold)||0));
        if(desired>assigned.length){const used=new Set(assigned.map(seat=>seat.seat));const free=Array.from({length:vehicle?.seats||42},(_,index)=>index+1).filter(seat=>!used.has(seat)).slice(0,desired-assigned.length);if(free.length)await db.insert(tripSeats).values(free.map(seat=>({tripId:item.id,seatNumber:seat,status:"blocked" as const,createdAt:now})))}
        if(desired<assigned.length){const removable=assigned.filter(seat=>!seat.bookingCode).slice(0,assigned.length-desired);for(const seat of removable)await db.delete(tripSeats).where(and(eq(tripSeats.tripId,item.id),eq(tripSeats.seatNumber,seat.seat),isNull(tripSeats.bookingCode)))}
      }
      if(ids.length)await db.delete(trips).where(notInArray(trips.id,ids));
    }
    await audit(request,access.user.id,"bulk_update",payload.entity,"collection",{records:payload.records.length});return Response.json(await adminData());
  }catch(error){return Response.json({error:error instanceof Error?error.message:"Não foi possível salvar os dados."},{status:409})}
}
