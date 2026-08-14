"use client";

import { ArrowRight, BusFront, Clock3, MapPin, Snowflake, Ticket, Usb, Wifi } from "lucide-react";
import type { Passenger, Trip } from "./types";
import { money } from "./data";

export function Brand({ inverse = false }: { inverse?: boolean }) { return <span className={`brand ${inverse ? "inverse" : ""}`}><BusFront size={22}/> VIAJÔ</span>; }

export function RouteLine({ trip, compact = false, origin=trip.origin??"Brasília", destination=trip.destination??"Goiânia" }: { trip: Trip; compact?: boolean; origin?:string; destination?:string }) {
  return <div className={`route-line ${compact ? "compact" : ""}`}>
    <div><strong>{trip.departure}</strong><span>{origin}</span></div>
    <div className="journey"><span>{trip.duration} · Direto</span><i><b/></i></div>
    <div className="arrival"><strong>{trip.arrival}</strong><span>{destination}</span></div>
  </div>;
}

const amenityIcons: Record<string, React.ReactNode> = { "Wi-Fi": <Wifi/>, USB: <Usb/>, "Ar-condicionado": <Snowflake/>, Banheiro: <span>WC</span> };
export function Amenities({ items }: { items: string[] }) { return <div className="amenities">{items.map(item => <span key={item}>{amenityIcons[item]} {item}</span>)}</div>; }

export function TripCard({ trip, onSelect }: { trip: Trip; onSelect: () => void }) {
  return <article className="trip-card">
    <div className="trip-main"><RouteLine trip={trip}/><div className="trip-meta"><span className="category">{trip.category}</span><Amenities items={trip.amenities}/><span className="availability">{trip.available} assentos disponíveis</span></div></div>
    <div className="trip-price"><small>por pessoa</small><strong>{money(trip.price)}</strong><button className="primary" onClick={onSelect}>Selecionar viagem <ArrowRight/></button></div>
  </article>;
}

export function Stepper({ active }: { active: number }) { return <ol className="stepper">{["Viagem", "Passageiro", "Pagamento", "Confirmação"].map((s, i) => <li className={i <= active ? "active" : ""} key={s}><b>{i + 1}</b><span>{s}</span></li>)}</ol>; }

export function Summary({ trip, seats, origin, destination, day, month, year }: { trip: Trip; seats: number[]; origin: string; destination: string; day: number; month?:number; year?:number }) { const total=trip.price*seats.length;const effectiveMonth=month??trip.travelMonth??8;const effectiveYear=year??trip.travelYear??2026;const dateLabel=new Intl.DateTimeFormat("pt-BR",{day:"2-digit",month:"long",year:"numeric"}).format(new Date(effectiveYear,effectiveMonth-1,day));return <aside className="summary"><span className="eyebrow">Sua viagem</span><h3>{origin} <ArrowRight/> {destination}</h3><p>{dateLabel} · {trip.departure} → {trip.arrival}</p><dl><div><dt>{seats.length===1?"Assento":"Assentos"}</dt><dd>{seats.join(", ")}</dd></div><div><dt>{seats.length} {seats.length===1?"passagem":"passagens"}</dt><dd>{money(total)}</dd></div><div><dt>Taxas</dt><dd>R$ 0,00</dd></div><div className="total"><dt>Total</dt><dd>{money(total)}</dd></div></dl></aside>; }

export function EmptyState() { return <div className="empty"><Clock3/><h3>Nenhuma viagem encontrada</h3><p>Não encontramos ônibus para esta data. Tente uma data próxima.</p><div><button>21 AGO</button><button>22 AGO</button><button>23 AGO</button></div></div>; }

export function LocationName({ city, terminal }: { city: string; terminal: string }) { return <div className="location-name"><MapPin/><span><strong>{city}</strong><small>{terminal}</small></span></div>; }

export function TicketStub({ code, passenger, trip, origin, destination, day, month, year }: { code: string; passenger: Passenger; trip: Trip; origin: string; destination: string; day: number; month?:number; year?:number }) { const effectiveMonth=month??trip.travelMonth??8;const effectiveYear=year??trip.travelYear??2026;const dateLabel=new Intl.DateTimeFormat("pt-BR",{day:"2-digit",month:"short"}).format(new Date(effectiveYear,effectiveMonth-1,day)).replace(".","").toUpperCase();return <article className="boarding-pass"><header><Brand inverse/><span>EMBARQUE DIGITAL</span></header><div className="ticket-route"><div><small>ORIGEM</small><strong>{origin}</strong></div><ArrowRight/><div><small>DESTINO</small><strong>{destination}</strong></div></div><div className="ticket-grid"><div><small>DATA</small><strong>{dateLabel}</strong></div><div><small>SAÍDA</small><strong>{trip.departure}</strong></div><div><small>ASSENTO</small><strong>{passenger.seat}</strong></div><div><small>CLASSE</small><strong>{trip.category}</strong></div></div><div className="ticket-bottom"><div><small>PASSAGEIRO</small><strong>{passenger.name}</strong><small>RESERVA · {code}</small></div><div className="qr" aria-label={`QR Code da passagem de ${passenger.name}`}>{Array.from({length: 49}, (_,i)=><i key={i} className={(i*7+i%5+passenger.seat)%3 ? "on":""}/>)}</div></div></article>; }
