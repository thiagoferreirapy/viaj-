import { and, desc, eq, inArray } from "drizzle-orm";
import { getD1, getDb } from "../../../db";
import { bookingPassengers, bookings, buses, routes, tripSeats, trips } from "../../../db/schema";
import { currentUser } from "../_lib/auth";

type PassengerInput={name:string;cpf:string;birthDate:string;email:string;phone:string;seat:number};
const bookingCode=()=>crypto.randomUUID().replace(/-/g,"").slice(0,8).toUpperCase();

export async function GET(request:Request){
  const user=await currentUser(request);if(!user)return Response.json({error:"Faça login para acessar suas viagens."},{status:401});const db=getDb();
  const rows=await db.select({code:bookings.code,tripId:bookings.tripId,paymentMethod:bookings.paymentMethod,paymentStatus:bookings.paymentStatus,status:bookings.status,totalCents:bookings.totalCents,createdAt:bookings.createdAt,date:trips.date,departure:trips.departure,arrival:trips.arrival,category:buses.category,origin:routes.origin,destination:routes.destination}).from(bookings).innerJoin(trips,eq(bookings.tripId,trips.id)).innerJoin(routes,eq(trips.routeId,routes.id)).innerJoin(buses,eq(trips.busId,buses.id)).where(eq(bookings.userId,user.id)).orderBy(desc(bookings.createdAt));
  const codes=rows.map(row=>row.code);const people=codes.length?await db.select().from(bookingPassengers).where(inArray(bookingPassengers.bookingCode,codes)):[];
  return Response.json({bookings:rows.map(row=>{const date=new Date(`${row.date}T12:00:00`);return{code:row.code,tripId:row.tripId,paid:row.paymentStatus==="paid",paymentMethod:row.paymentMethod,total:row.totalCents/100,origin:row.origin.split(",")[0],destination:row.destination.split(",")[0],day:date.getDate(),month:date.getMonth()+1,year:date.getFullYear(),departure:row.departure,arrival:row.arrival,category:row.category,status:row.status,createdAt:row.createdAt,passengers:people.filter(person=>person.bookingCode===row.code).map(person=>({id:person.id,name:person.name,cpf:person.cpf,birthDate:person.birthDate,email:person.email,phone:person.phone,seat:person.seatNumber}))}})});
}

export async function POST(request:Request){
  try{
    const user=await currentUser(request);if(!user)return Response.json({error:"Faça login para concluir a compra."},{status:401});
    const payload=await request.json() as {tripId?:string;paymentMethod?:"pix"|"card";passengers?:PassengerInput[]};const passengers=payload.passengers||[];
    if(!payload.tripId||!payload.paymentMethod||!passengers.length)return Response.json({error:"Dados da reserva incompletos."},{status:400});
    const db=getDb();const [trip]=await db.select({id:trips.id,date:trips.date,departure:trips.departure,arrival:trips.arrival,priceCents:trips.priceCents,status:trips.status,busSeats:buses.seats,origin:routes.origin,destination:routes.destination}).from(trips).innerJoin(buses,eq(trips.busId,buses.id)).innerJoin(routes,eq(trips.routeId,routes.id)).where(eq(trips.id,payload.tripId)).limit(1);
    if(!trip||trip.status!=="Confirmada")return Response.json({error:"Esta viagem não está disponível para reserva."},{status:409});
    const requestedSeats=passengers.map(person=>Number(person.seat));if(new Set(requestedSeats).size!==requestedSeats.length||requestedSeats.some(seat=>!Number.isInteger(seat)||seat<1||seat>trip.busSeats))return Response.json({error:"Seleção de assentos inválida."},{status:400});
    const occupied=await db.select({seat:tripSeats.seatNumber}).from(tripSeats).where(and(eq(tripSeats.tripId,trip.id),inArray(tripSeats.seatNumber,requestedSeats)));if(occupied.length)return Response.json({error:`O assento ${occupied[0].seat} acabou de ser ocupado. Escolha outro.`},{status:409});
    const code=bookingCode();const now=new Date().toISOString();const totalCents=trip.priceCents*passengers.length;const d1=getD1();const statements=[d1.prepare("INSERT INTO bookings (code,user_id,trip_id,payment_method,payment_status,status,total_cents,created_at) VALUES (?,?,?,?,?,?,?,?)").bind(code,user.id,trip.id,payload.paymentMethod,"paid","confirmed",totalCents,now),...passengers.flatMap((person,index)=>{const id=`passenger-${crypto.randomUUID()}`;return[d1.prepare("INSERT INTO booking_passengers (id,booking_code,name,cpf,birth_date,email,phone,seat_number) VALUES (?,?,?,?,?,?,?,?)").bind(id,code,person.name,person.cpf,person.birthDate,person.email,person.phone,person.seat),d1.prepare("INSERT INTO trip_seats (trip_id,seat_number,booking_code,status,created_at) VALUES (?,?,?,?,?)").bind(trip.id,person.seat,code,"occupied",now)]})];await d1.batch(statements);
    const date=new Date(`${trip.date}T12:00:00`);return Response.json({booking:{code,tripId:trip.id,paid:true,paymentMethod:payload.paymentMethod,total:totalCents/100,origin:trip.origin.split(",")[0],destination:trip.destination.split(",")[0],day:date.getDate(),month:date.getMonth()+1,year:date.getFullYear(),passengers:passengers.map((person,index)=>({...person,id:`passenger-${index+1}`})),createdAt:now}},{status:201});
  }catch(error){return Response.json({error:error instanceof Error?error.message:"Não foi possível concluir a reserva."},{status:500})}
}
