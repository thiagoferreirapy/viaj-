import { eq } from "drizzle-orm";
import { getDb } from "../../../../db";
import { bookingPassengers, bookings, savedPassengers } from "../../../../db/schema";
import { currentUser } from "../../_lib/auth";
import { audit } from "../../_lib/audit";

export async function GET(request:Request){const user=await currentUser(request);if(!user)return Response.json({error:"Não autorizado."},{status:401});const db=getDb();const [reservations,passengers]=await Promise.all([db.select().from(bookings).where(eq(bookings.userId,user.id)),db.select().from(savedPassengers).where(eq(savedPassengers.userId,user.id))]);const people=[];for(const booking of reservations)people.push(...await db.select().from(bookingPassengers).where(eq(bookingPassengers.bookingCode,booking.code)));await audit(request,user.id,"export","account",user.id);return Response.json({exportedAt:new Date().toISOString(),account:{id:user.id,name:user.name,cpf:user.cpf,birthDate:user.birthDate,email:user.email,phone:user.phone,createdAt:user.createdAt},savedPassengers:passengers,bookings:reservations,bookingPassengers:people},{headers:{"Content-Disposition":`attachment; filename="viajo-${user.id}.json"`,"Cache-Control":"no-store"}})}
