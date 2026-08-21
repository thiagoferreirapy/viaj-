import { index, integer, primaryKey, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users",{
  id:text("id").primaryKey(),
  name:text("name").notNull(),
  cpf:text("cpf").notNull(),
  birthDate:text("birth_date").notNull(),
  email:text("email").notNull(),
  phone:text("phone").notNull(),
  passwordHash:text("password_hash").notNull(),
  passwordSalt:text("password_salt").notNull(),
  role:text("role",{enum:["customer","admin"]}).notNull().default("customer"),
  emailVerifiedAt:text("email_verified_at"),
  asaasCustomerId:text("asaas_customer_id"),
  createdAt:text("created_at").notNull(),
  updatedAt:text("updated_at").notNull(),
},table=>[uniqueIndex("idx_users_email_unique").on(table.email),uniqueIndex("idx_users_cpf_unique").on(table.cpf)]);

export const sessions = sqliteTable("sessions",{
  tokenHash:text("token_hash").primaryKey(),
  userId:text("user_id").notNull().references(()=>users.id,{onDelete:"cascade"}),
  expiresAt:text("expires_at").notNull(),
  createdAt:text("created_at").notNull(),
},table=>[index("idx_sessions_user_id").on(table.userId),index("idx_sessions_expires_at").on(table.expiresAt)]);

export const routes = sqliteTable("routes",{
  id:text("id").primaryKey(),
  origin:text("origin").notNull(),
  destination:text("destination").notNull(),
  originTerminal:text("origin_terminal").notNull(),
  destinationTerminal:text("destination_terminal").notNull(),
  duration:text("duration").notNull(),
  distance:text("distance").notNull(),
  status:text("status",{enum:["Ativa","Pausada"]}).notNull().default("Ativa"),
  createdAt:text("created_at").notNull(),
  updatedAt:text("updated_at").notNull(),
},table=>[index("idx_routes_origin_destination").on(table.origin,table.destination),index("idx_routes_status").on(table.status)]);

export const buses = sqliteTable("buses",{
  id:text("id").primaryKey(),
  plate:text("plate").notNull(),
  model:text("model").notNull(),
  category:text("category").notNull(),
  seats:integer("seats").notNull(),
  year:integer("year").notNull(),
  status:text("status",{enum:["Ativo","Em viagem","Manutenção"]}).notNull().default("Ativo"),
  description:text("description").notNull().default(""),
  amenities:text("amenities").notNull().default("[]"),
  createdAt:text("created_at").notNull(),
  updatedAt:text("updated_at").notNull(),
},table=>[uniqueIndex("idx_buses_plate_unique").on(table.plate),index("idx_buses_status").on(table.status)]);

export const trips = sqliteTable("trips",{
  id:text("id").primaryKey(),
  routeId:text("route_id").notNull().references(()=>routes.id,{onDelete:"restrict"}),
  date:text("date").notNull(),
  departure:text("departure").notNull(),
  arrival:text("arrival").notNull(),
  busId:text("bus_id").notNull().references(()=>buses.id,{onDelete:"restrict"}),
  driver:text("driver").notNull(),
  priceCents:integer("price_cents").notNull(),
  status:text("status",{enum:["Confirmada","Rascunho","Embarcando","Concluída","Cancelada"]}).notNull().default("Confirmada"),
  createdAt:text("created_at").notNull(),
  updatedAt:text("updated_at").notNull(),
},table=>[index("idx_trips_date_status").on(table.date,table.status),index("idx_trips_route_date").on(table.routeId,table.date),index("idx_trips_bus_id").on(table.busId)]);

export const bookings = sqliteTable("bookings",{
  code:text("code").primaryKey(),
  userId:text("user_id").notNull().references(()=>users.id,{onDelete:"restrict"}),
  tripId:text("trip_id").notNull().references(()=>trips.id,{onDelete:"restrict"}),
  paymentMethod:text("payment_method",{enum:["pix","card"]}).notNull(),
  paymentStatus:text("payment_status",{enum:["paid","pending","refunded","failed"]}).notNull().default("pending"),
  status:text("status",{enum:["pending","confirmed","cancelled","completed"]}).notNull().default("pending"),
  totalCents:integer("total_cents").notNull(),
  paymentProvider:text("payment_provider").notNull().default("demo"),
  providerPaymentId:text("provider_payment_id"),
  invoiceUrl:text("invoice_url"),
  pixPayload:text("pix_payload"),
  pixEncodedImage:text("pix_encoded_image"),
  expiresAt:text("expires_at"),
  createdAt:text("created_at").notNull(),
  updatedAt:text("updated_at").notNull(),
},table=>[index("idx_bookings_user_created").on(table.userId,table.createdAt),index("idx_bookings_trip_id").on(table.tripId),index("idx_bookings_status").on(table.status),uniqueIndex("idx_bookings_provider_payment").on(table.providerPaymentId)]);

export const paymentWebhookEvents = sqliteTable("payment_webhook_events",{
  id:text("id").primaryKey(),
  provider:text("provider").notNull(),
  event:text("event").notNull(),
  paymentId:text("payment_id"),
  receivedAt:text("received_at").notNull(),
});

export const authTokens = sqliteTable("auth_tokens",{
  tokenHash:text("token_hash").primaryKey(),
  userId:text("user_id").notNull().references(()=>users.id,{onDelete:"cascade"}),
  type:text("type",{enum:["verify_email","reset_password"]}).notNull(),
  expiresAt:text("expires_at").notNull(),
  usedAt:text("used_at"),
  createdAt:text("created_at").notNull(),
},table=>[index("idx_auth_tokens_user_type").on(table.userId,table.type),index("idx_auth_tokens_expires_at").on(table.expiresAt)]);

export const loginAttempts = sqliteTable("login_attempts",{
  key:text("key").primaryKey(),
  attempts:integer("attempts").notNull().default(0),
  windowStartedAt:text("window_started_at").notNull(),
  blockedUntil:text("blocked_until"),
  updatedAt:text("updated_at").notNull(),
});

export const auditLogs = sqliteTable("audit_logs",{
  id:text("id").primaryKey(),
  actorUserId:text("actor_user_id").references(()=>users.id,{onDelete:"set null"}),
  action:text("action").notNull(),
  entityType:text("entity_type").notNull(),
  entityId:text("entity_id"),
  metadata:text("metadata").notNull().default("{}"),
  ipHash:text("ip_hash"),
  createdAt:text("created_at").notNull(),
},table=>[index("idx_audit_actor_created").on(table.actorUserId,table.createdAt),index("idx_audit_entity").on(table.entityType,table.entityId)]);

export const notifications = sqliteTable("notifications",{
  id:text("id").primaryKey(),
  userId:text("user_id").notNull().references(()=>users.id,{onDelete:"cascade"}),
  type:text("type").notNull(),
  title:text("title").notNull(),
  message:text("message").notNull(),
  readAt:text("read_at"),
  createdAt:text("created_at").notNull(),
},table=>[index("idx_notifications_user_created").on(table.userId,table.createdAt)]);

export const operationSettings = sqliteTable("operation_settings",{
  id:text("id").primaryKey(),
  tradeName:text("trade_name").notNull(),
  cnpj:text("cnpj").notNull(),
  operationalEmail:text("operational_email").notNull(),
  minimumAdvanceMinutes:integer("minimum_advance_minutes").notNull().default(30),
  bookingLimit:integer("booking_limit").notNull().default(42),
  updatedAt:text("updated_at").notNull(),
});

export const bookingPassengers = sqliteTable("booking_passengers",{
  id:text("id").primaryKey(),
  bookingCode:text("booking_code").notNull().references(()=>bookings.code,{onDelete:"cascade"}),
  name:text("name").notNull(),
  cpf:text("cpf").notNull(),
  birthDate:text("birth_date").notNull(),
  email:text("email").notNull(),
  phone:text("phone").notNull(),
  seatNumber:integer("seat_number").notNull(),
},table=>[index("idx_booking_passengers_booking").on(table.bookingCode),uniqueIndex("idx_booking_passengers_booking_seat").on(table.bookingCode,table.seatNumber)]);

export const tripSeats = sqliteTable("trip_seats",{
  tripId:text("trip_id").notNull().references(()=>trips.id,{onDelete:"cascade"}),
  seatNumber:integer("seat_number").notNull(),
  bookingCode:text("booking_code").references(()=>bookings.code,{onDelete:"set null"}),
  status:text("status",{enum:["occupied","blocked"]}).notNull().default("occupied"),
  createdAt:text("created_at").notNull(),
},table=>[primaryKey({columns:[table.tripId,table.seatNumber]}),index("idx_trip_seats_booking").on(table.bookingCode)]);

export const savedPassengers = sqliteTable("saved_passengers",{
  id:text("id").primaryKey(),
  userId:text("user_id").notNull().references(()=>users.id,{onDelete:"cascade"}),
  name:text("name").notNull(),
  cpf:text("cpf").notNull(),
  birthDate:text("birth_date").notNull(),
  email:text("email").notNull(),
  phone:text("phone").notNull(),
  createdAt:text("created_at").notNull(),
  updatedAt:text("updated_at").notNull(),
},table=>[index("idx_saved_passengers_user").on(table.userId)]);
