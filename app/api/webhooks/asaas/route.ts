import { eq } from "drizzle-orm";
import { getDb } from "../../../../db";
import { bookings, paymentWebhookEvents, tripSeats } from "../../../../db/schema";
import { asaasWebhookToken } from "../../_lib/asaas";
import { notify } from "../../_lib/audit";

type AsaasWebhook={id?:string;event?:string;payment?:{id?:string;status?:string;externalReference?:string}};
const failedEvents=new Set(["PAYMENT_REFUNDED","PAYMENT_DELETED","PAYMENT_CREDIT_CARD_CAPTURE_REFUSED","PAYMENT_REPROVED_BY_RISK_ANALYSIS","PAYMENT_CHARGEBACK_REQUESTED"]);

export async function POST(request:Request){
  const expected=asaasWebhookToken();
  if(!expected||request.headers.get("asaas-access-token")!==expected)return Response.json({error:"Webhook não autorizado."},{status:401});
  const payload=await request.json() as AsaasWebhook;const eventId=payload.id||"";const event=payload.event||"";const paymentId=payload.payment?.id||"";
  if(!eventId||!event||!paymentId)return Response.json({error:"Evento inválido."},{status:400});
  const db=getDb();const existing=await db.select({id:paymentWebhookEvents.id}).from(paymentWebhookEvents).where(eq(paymentWebhookEvents.id,eventId)).limit(1);if(existing.length)return Response.json({ok:true,duplicate:true});
  const [booking]=await db.select({code:bookings.code,userId:bookings.userId,status:bookings.status,expiresAt:bookings.expiresAt,paymentMethod:bookings.paymentMethod}).from(bookings).where(eq(bookings.providerPaymentId,paymentId)).limit(1);
  await db.insert(paymentWebhookEvents).values({id:eventId,provider:"asaas",event,paymentId,receivedAt:new Date().toISOString()});
  if(!booking)return Response.json({ok:true,unmatched:true});
  const now=new Date().toISOString();
  const paymentSettled=event==="PAYMENT_RECEIVED"||(event==="PAYMENT_CONFIRMED"&&booking.paymentMethod==="card");
  if(paymentSettled){const canConfirm=booking.status==="pending"&&(!booking.expiresAt||booking.expiresAt>=now);await db.update(bookings).set({paymentStatus:"paid",status:canConfirm?"confirmed":"cancelled",updatedAt:now}).where(eq(bookings.code,booking.code));await notify(booking.userId,canConfirm?"payment_confirmed":"payment_late",canConfirm?"Pagamento confirmado":"Pagamento recebido após expiração",canConfirm?`A reserva ${booking.code} está confirmada.`:`A reserva ${booking.code} expirou; procure o atendimento para o estorno.`)}
  if(failedEvents.has(event)){await db.update(bookings).set({paymentStatus:event==="PAYMENT_REFUNDED"?"refunded":"failed",status:"cancelled",updatedAt:now}).where(eq(bookings.code,booking.code));await db.delete(tripSeats).where(eq(tripSeats.bookingCode,booking.code));await notify(booking.userId,"payment_failed","Reserva cancelada",`O pagamento da reserva ${booking.code} não foi concluído ou foi estornado.`)}
  return Response.json({ok:true});
}
