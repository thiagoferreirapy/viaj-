export type Trip = { id: string; departure: string; arrival: string; duration: string; category: string; price: number; available: number; amenities: string[] };
export type Booking = { code: string; passenger: string; seat: number; tripId: string; paid: boolean };
export type AdminSection = "overview" | "trips" | "routes" | "buses" | "drivers" | "bookings" | "passengers" | "coupons" | "finance";
