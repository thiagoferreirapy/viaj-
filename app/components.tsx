"use client";

import { ArrowRight, BusFront, Clock3, MapPin, Snowflake, Ticket, Usb, Wifi } from "lucide-react";
import type { Trip } from "./types";
import { money } from "./data";

export function Brand({ inverse = false }: { inverse?: boolean }) { return <span className={`brand ${inverse ? "inverse" : ""}`}><BusFront size={22}/> VIAJÔ</span>; }

export function RouteLine({ trip, compact = false }: { trip: Trip; compact?: boolean }) {
  return <div className={`route-line ${compact ? "compact" : ""}`}>
    <div><strong>{trip.departure}</strong><span>Brasília</span></div>
    <div className="journey"><span>{trip.duration} · Direto</span><i><b/></i></div>
    <div className="arrival"><strong>{trip.arrival}</strong><span>Goiânia</span></div>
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

export function Summary({ trip, seat }: { trip: Trip; seat: number }) { return <aside className="summary"><span className="eyebrow">Sua viagem</span><h3>Brasília <ArrowRight/> Goiânia</h3><p>20 de agosto · {trip.departure} → {trip.arrival}</p><dl><div><dt>Assento</dt><dd>{seat}</dd></div><div><dt>Passagem</dt><dd>{money(trip.price)}</dd></div><div><dt>Taxas</dt><dd>R$ 0,00</dd></div><div className="total"><dt>Total</dt><dd>{money(trip.price)}</dd></div></dl></aside>; }

export function EmptyState() { return <div className="empty"><Clock3/><h3>Nenhuma viagem encontrada</h3><p>Não encontramos ônibus para esta data. Tente uma data próxima.</p><div><button>21 AGO</button><button>22 AGO</button><button>23 AGO</button></div></div>; }

export function LocationName({ city, terminal }: { city: string; terminal: string }) { return <div className="location-name"><MapPin/><span><strong>{city}</strong><small>{terminal}</small></span></div>; }

export function TicketStub({ code, passenger, seat, trip }: { code: string; passenger: string; seat: number; trip: Trip }) { return <article className="boarding-pass"><header><Brand inverse/><span>EMBARQUE DIGITAL</span></header><div className="ticket-route"><div><small>ORIGEM</small><strong>Brasília</strong></div><ArrowRight/><div><small>DESTINO</small><strong>Goiânia</strong></div></div><div className="ticket-grid"><div><small>DATA</small><strong>20 AGO</strong></div><div><small>SAÍDA</small><strong>{trip.departure}</strong></div><div><small>ASSENTO</small><strong>{seat}</strong></div><div><small>CLASSE</small><strong>{trip.category}</strong></div></div><div className="ticket-bottom"><div><small>PASSAGEIRO</small><strong>{passenger}</strong><small>RESERVA · {code}</small></div><div className="qr" aria-label="QR Code da passagem">{Array.from({length: 49}, (_,i)=><i key={i} className={(i*7+i%5)%3 ? "on":""}/>)}</div></div></article>; }
