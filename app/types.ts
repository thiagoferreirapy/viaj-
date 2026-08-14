export type Trip = { id: string; departure: string; arrival: string; duration: string; category: string; price: number; available: number; amenities: string[]; origin?:string; destination?:string; travelMonth?:number; travelYear?:number };
export type Passenger = { id: string; name: string; cpf: string; birthDate: string; email: string; phone: string; seat: number };
export type AppUser = { id: string; name: string; cpf: string; birthDate: string; email: string; phone: string; createdAt: string };
export type Booking = {
  code: string;
  tripId: string;
  paid: boolean;
  paymentMethod: "pix" | "card";
  total: number;
  origin: string;
  destination: string;
  day: number;
  month?: number;
  year?: number;
  passengers: Passenger[];
  createdAt: string;
};
export type AdminSection = "overview" | "trips" | "routes" | "buses" | "drivers" | "bookings" | "passengers" | "coupons" | "finance";
