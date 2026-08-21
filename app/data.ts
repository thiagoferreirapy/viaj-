import type { Trip } from "./types";

export const trips: Trip[] = [
  { id: "exec-0730", departure: "07:30", arrival: "11:10", duration: "3h40", category: "Executivo", price: 79.9, available: 18, amenities: ["Wi-Fi", "USB", "Ar-condicionado", "Banheiro"] },
  { id: "semi-0920", departure: "09:20", arrival: "13:05", duration: "3h45", category: "Semi-leito", price: 94.9, available: 9, amenities: ["Wi-Fi", "USB", "Ar-condicionado"] },
  { id: "conv-1410", departure: "14:10", arrival: "18:15", duration: "4h05", category: "Convencional", price: 64.9, available: 26, amenities: ["USB", "Ar-condicionado", "Banheiro"] },
];

export const destinations = [
  { name: "Goiânia", state: "GO", price: 59, image: "https://images.unsplash.com/photo-1594640705123-4009f76b1afd?auto=format&fit=crop&w=900&q=80" },
  { name: "Caldas Novas", state: "GO", price: 79, image: "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=900&q=80" },
  { name: "São Paulo", state: "SP", price: 149, image: "https://images.unsplash.com/photo-1543059080-f9b1272213d5?auto=format&fit=crop&w=900&q=80" },
  { name: "Belo Horizonte", state: "MG", price: 129, image: "https://images.unsplash.com/photo-1585072163071-e8b0374435a7?auto=format&fit=crop&w=900&q=80" },
];

export const occupiedSeats = new Set([2, 5, 8, 9, 11, 15, 19, 22, 27, 31, 36, 39]);
export const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
