import { getDb } from ".";
import { buses, routes, tripSeats, trips } from "./schema";

const now="2026-08-14T12:00:00.000Z";

export async function ensureSeedData(){
  const db=getDb();
  const existing=await db.select({id:routes.id}).from(routes).limit(1);
  if(existing.length)return;
  await db.insert(routes).values([
    {id:"route-bsb-gyn",origin:"Brasília, DF",destination:"Goiânia, GO",originTerminal:"Rodoviária Interestadual de Brasília",destinationTerminal:"Terminal Rodoviário de Goiânia",duration:"3h40",distance:"210 km",status:"Ativa",createdAt:now,updatedAt:now},
    {id:"route-bsb-anp",origin:"Brasília, DF",destination:"Anápolis, GO",originTerminal:"Rodoviária Interestadual de Brasília",destinationTerminal:"Terminal Rodoviário Josias Moreira Braga",duration:"2h35",distance:"155 km",status:"Ativa",createdAt:now,updatedAt:now},
    {id:"route-gyn-cnv",origin:"Goiânia, GO",destination:"Caldas Novas, GO",originTerminal:"Terminal Rodoviário de Goiânia",destinationTerminal:"Terminal Rodoviário de Caldas Novas",duration:"3h10",distance:"172 km",status:"Ativa",createdAt:now,updatedAt:now},
  ]);
  await db.insert(buses).values([
    {id:"BR-1042",plate:"ABC-1D23",model:"Marcopolo Paradiso G8",category:"Executivo",seats:42,year:2025,status:"Em viagem",description:"Ônibus executivo com poltronas reclináveis, iluminação individual e amplo bagageiro.",amenities:JSON.stringify(["Wi-Fi","USB","Ar-condicionado","Banheiro"]),createdAt:now,updatedAt:now},
    {id:"BR-1088",plate:"DEF-4G56",model:"Comil Campione Invictus",category:"Semi-leito",seats:46,year:2024,status:"Ativo",description:"Veículo semi-leito preparado para rotas regionais de média duração.",amenities:JSON.stringify(["Wi-Fi","USB","Ar-condicionado"]),createdAt:now,updatedAt:now},
    {id:"BR-1097",plate:"GHI-7J89",model:"Busscar Vissta Buss",category:"Leito",seats:36,year:2026,status:"Manutenção",description:"Configuração leito premium, cortinas individuais e apoio completo para pernas.",amenities:JSON.stringify(["Wi-Fi","USB","Ar-condicionado","Banheiro","Água"]),createdAt:now,updatedAt:now},
  ]);
  await db.insert(trips).values([
    {id:"VJ-2031",routeId:"route-bsb-gyn",date:"2026-08-20",departure:"07:30",arrival:"11:10",busId:"BR-1042",driver:"João Pereira",priceCents:7990,status:"Confirmada",createdAt:now,updatedAt:now},
    {id:"VJ-2032",routeId:"route-bsb-anp",date:"2026-08-20",departure:"08:20",arrival:"10:55",busId:"BR-1088",driver:"Marcos Lima",priceCents:5990,status:"Confirmada",createdAt:now,updatedAt:now},
    {id:"VJ-2033",routeId:"route-gyn-cnv",date:"2026-08-20",departure:"09:10",arrival:"12:20",busId:"BR-1097",driver:"Ana Costa",priceCents:8490,status:"Rascunho",createdAt:now,updatedAt:now},
    {id:"VJ-2034",routeId:"route-bsb-gyn",date:"2026-08-21",departure:"14:10",arrival:"17:50",busId:"BR-1088",driver:"Carlos Mendes",priceCents:7490,status:"Confirmada",createdAt:now,updatedAt:now},
  ]);
  const occupancy=[{tripId:"VJ-2031",count:12},{tripId:"VJ-2032",count:10},{tripId:"VJ-2033",count:8},{tripId:"VJ-2034",count:6}];
  for(const item of occupancy)await db.insert(tripSeats).values(Array.from({length:item.count},(_,index)=>({tripId:item.tripId,seatNumber:index*3%42+1,status:"blocked" as const,createdAt:now}))).onConflictDoNothing();
}
