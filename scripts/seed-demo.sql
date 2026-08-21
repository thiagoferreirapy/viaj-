-- Catálogo demonstrativo VIAJÔ. Pode ser executado mais de uma vez.
-- Não cria clientes, reservas ou outros dados pessoais.

INSERT OR IGNORE INTO routes
  (id, origin, destination, origin_terminal, destination_terminal, duration, distance, status, created_at, updated_at)
VALUES
  ('route-bsb-sp',  'Brasília, DF',       'São Paulo, SP',       'Rodoviária Interestadual de Brasília', 'Terminal Rodoviário Tietê',              '14h30', '1015 km', 'Ativa', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('route-bsb-bh',  'Brasília, DF',       'Belo Horizonte, MG',  'Rodoviária Interestadual de Brasília', 'Terminal Rodoviário de Belo Horizonte',    '10h40', '740 km',  'Ativa', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('route-bsb-udi', 'Brasília, DF',       'Uberlândia, MG',      'Rodoviária Interestadual de Brasília', 'Terminal Rodoviário Presidente Castelo Branco', '7h20', '430 km', 'Ativa', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('route-gyn-sp',  'Goiânia, GO',        'São Paulo, SP',       'Terminal Rodoviário de Goiânia',       'Terminal Rodoviário Tietê',              '13h10', '925 km',  'Ativa', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('route-gyn-rio', 'Goiânia, GO',        'Rio de Janeiro, RJ',  'Terminal Rodoviário de Goiânia',       'Rodoviária Novo Rio',                       '18h20', '1335 km', 'Ativa', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('route-cnv-bsb', 'Caldas Novas, GO',   'Brasília, DF',        'Terminal Rodoviário de Caldas Novas',  'Rodoviária Interestadual de Brasília',   '4h50',  '300 km',  'Ativa', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z');

INSERT OR IGNORE INTO buses
  (id, plate, model, category, seats, year, status, description, amenities, created_at, updated_at)
VALUES
  ('BR-1110', 'JKL-2M34', 'Marcopolo Paradiso G8 1800 DD', 'Leito',       40, 2026, 'Ativo', 'Double decker leito para viagens de longa distância.', '["Wi-Fi","USB","Ar-condicionado","Banheiro","Água"]', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('BR-1124', 'MNO-5P67', 'Comil Campione Invictus DD',    'Semi-leito',  44, 2025, 'Ativo', 'Ônibus semi-leito com tomadas individuais e amplo bagageiro.', '["Wi-Fi","USB","Ar-condicionado","Banheiro"]', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('BR-1131', 'QRS-8T90', 'Busscar Vissta Buss DD',        'Leito-cama',  32, 2026, 'Ativo', 'Cabines leito-cama para rotas noturnas premium.', '["Wi-Fi","USB","Ar-condicionado","Banheiro","Água","Manta"]', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('BR-1145', 'UVW-1X23', 'Marcopolo Viaggio G8 1050',     'Executivo',   46, 2024, 'Ativo', 'Executivo versátil para ligações regionais.', '["Wi-Fi","USB","Ar-condicionado"]', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('BR-1152', 'YZA-4B56', 'Mascarello Roma R6',            'Convencional',48, 2023, 'Ativo', 'Veículo convencional climatizado para trajetos curtos.', '["USB","Ar-condicionado"]', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z');

INSERT OR IGNORE INTO trips
  (id, route_id, date, departure, arrival, bus_id, driver, price_cents, status, created_at, updated_at)
VALUES
  ('VJ-2101', 'route-bsb-gyn', '2026-08-21', '06:30', '10:10', 'BR-1145', 'Fernanda Alves', 6990,  'Confirmada', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('VJ-2102', 'route-bsb-gyn', '2026-08-21', '18:00', '21:40', 'BR-1042', 'João Pereira',   7990,  'Confirmada', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('VJ-2103', 'route-bsb-anp', '2026-08-22', '08:00', '10:35', 'BR-1088', 'Marcos Lima',     5990,  'Confirmada', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('VJ-2104', 'route-gyn-cnv', '2026-08-22', '09:30', '12:40', 'BR-1145', 'Ana Costa',       7490,  'Confirmada', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('VJ-2105', 'route-cnv-bsb', '2026-08-23', '14:00', '18:50', 'BR-1124', 'Carlos Mendes',   8990,  'Confirmada', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('VJ-2106', 'route-bsb-udi', '2026-08-23', '07:15', '14:35', 'BR-1124', 'Luciana Rocha',   12990, 'Confirmada', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('VJ-2107', 'route-bsb-bh',  '2026-08-24', '20:00', '06:40', 'BR-1131', 'Rafael Martins',  21990, 'Confirmada', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('VJ-2108', 'route-bsb-sp',  '2026-08-24', '17:30', '08:00', 'BR-1110', 'Patrícia Gomes',  25990, 'Confirmada', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('VJ-2109', 'route-gyn-sp',  '2026-08-25', '18:20', '07:30', 'BR-1131', 'Eduardo Nunes',   23990, 'Confirmada', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('VJ-2110', 'route-gyn-rio', '2026-08-25', '13:00', '07:20', 'BR-1110', 'Sílvia Andrade',  28990, 'Confirmada', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('VJ-2111', 'route-bsb-gyn', '2026-08-26', '07:30', '11:10', 'BR-1088', 'Marcos Lima',     6490,  'Confirmada', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('VJ-2112', 'route-gyn-cnv', '2026-08-26', '16:10', '19:20', 'BR-1145', 'Fernanda Alves',  7490,  'Confirmada', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('VJ-2113', 'route-bsb-udi', '2026-08-27', '22:00', '05:20', 'BR-1124', 'Carlos Mendes',   13990, 'Confirmada', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('VJ-2114', 'route-bsb-bh',  '2026-08-28', '19:30', '06:10', 'BR-1110', 'Luciana Rocha',   19990, 'Confirmada', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('VJ-2115', 'route-bsb-sp',  '2026-08-28', '16:00', '06:30', 'BR-1131', 'Rafael Martins',  27990, 'Confirmada', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('VJ-2116', 'route-gyn-sp',  '2026-08-29', '19:00', '08:10', 'BR-1110', 'Patrícia Gomes',  24990, 'Confirmada', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('VJ-2117', 'route-cnv-bsb', '2026-08-30', '08:00', '12:50', 'BR-1145', 'Ana Costa',       8490,  'Confirmada', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('VJ-2118', 'route-bsb-gyn', '2026-08-31', '12:30', '16:10', 'BR-1042', 'João Pereira',   7290,  'Confirmada', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('VJ-2119', 'route-bsb-sp',  '2026-09-04', '18:00', '08:30', 'BR-1110', 'Eduardo Nunes',   26990, 'Confirmada', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'),
  ('VJ-2120', 'route-gyn-rio', '2026-09-05', '12:30', '06:50', 'BR-1131', 'Sílvia Andrade',  29990, 'Confirmada', '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z');

-- Grade recorrente: as rotas mais procuradas têm saída todos os dias.
WITH RECURSIVE calendar(date) AS (
  SELECT '2026-08-21'
  UNION ALL SELECT date(date, '+1 day') FROM calendar WHERE date < '2026-09-15'
), schedule(route_id, code, departure, arrival, bus_id, driver, price_cents) AS (
  VALUES
    ('route-bsb-gyn', 'BSBGYN', '07:30', '11:10', 'BR-1042', 'João Pereira',   7990),
    ('route-bsb-anp', 'BSBANP', '08:20', '10:55', 'BR-1088', 'Marcos Lima',     5990),
    ('route-gyn-cnv', 'GYNCNV', '09:10', '12:20', 'BR-1145', 'Ana Costa',       7490),
    ('route-bsb-sp',  'BSBSAO', '17:30', '08:00', 'BR-1110', 'Patrícia Gomes', 25990),
    ('route-bsb-bh',  'BSBBHZ', '20:00', '06:40', 'BR-1131', 'Rafael Martins',  21990),
    ('route-gyn-sp',  'GYNSAO', '18:20', '07:30', 'BR-1124', 'Eduardo Nunes',   23990)
)
INSERT OR IGNORE INTO trips
  (id, route_id, date, departure, arrival, bus_id, driver, price_cents, status, created_at, updated_at)
SELECT 'AUTO-' || schedule.code || '-' || replace(calendar.date, '-', ''),
  schedule.route_id, calendar.date, schedule.departure, schedule.arrival,
  schedule.bus_id, schedule.driver, schedule.price_cents, 'Confirmada',
  '2026-08-20T12:00:00.000Z', '2026-08-20T12:00:00.000Z'
FROM calendar CROSS JOIN schedule;

-- Ocupação artificial, sem reserva ou passageiro associado.
INSERT OR IGNORE INTO trip_seats (trip_id, seat_number, booking_code, status, created_at)
VALUES
  ('VJ-2101',1,NULL,'blocked','2026-08-20T12:00:00.000Z'), ('VJ-2101',4,NULL,'blocked','2026-08-20T12:00:00.000Z'), ('VJ-2101',8,NULL,'blocked','2026-08-20T12:00:00.000Z'),
  ('VJ-2102',2,NULL,'blocked','2026-08-20T12:00:00.000Z'), ('VJ-2102',5,NULL,'blocked','2026-08-20T12:00:00.000Z'), ('VJ-2102',9,NULL,'blocked','2026-08-20T12:00:00.000Z'), ('VJ-2102',14,NULL,'blocked','2026-08-20T12:00:00.000Z'),
  ('VJ-2105',3,NULL,'blocked','2026-08-20T12:00:00.000Z'), ('VJ-2105',7,NULL,'blocked','2026-08-20T12:00:00.000Z'),
  ('VJ-2107',1,NULL,'blocked','2026-08-20T12:00:00.000Z'), ('VJ-2107',6,NULL,'blocked','2026-08-20T12:00:00.000Z'), ('VJ-2107',12,NULL,'blocked','2026-08-20T12:00:00.000Z'), ('VJ-2107',18,NULL,'blocked','2026-08-20T12:00:00.000Z'),
  ('VJ-2108',2,NULL,'blocked','2026-08-20T12:00:00.000Z'), ('VJ-2108',10,NULL,'blocked','2026-08-20T12:00:00.000Z'), ('VJ-2108',16,NULL,'blocked','2026-08-20T12:00:00.000Z'), ('VJ-2108',22,NULL,'blocked','2026-08-20T12:00:00.000Z'), ('VJ-2108',28,NULL,'blocked','2026-08-20T12:00:00.000Z'),
  ('VJ-2109',4,NULL,'blocked','2026-08-20T12:00:00.000Z'), ('VJ-2109',11,NULL,'blocked','2026-08-20T12:00:00.000Z'), ('VJ-2109',19,NULL,'blocked','2026-08-20T12:00:00.000Z'),
  ('VJ-2110',5,NULL,'blocked','2026-08-20T12:00:00.000Z'), ('VJ-2110',13,NULL,'blocked','2026-08-20T12:00:00.000Z'), ('VJ-2110',21,NULL,'blocked','2026-08-20T12:00:00.000Z'), ('VJ-2110',29,NULL,'blocked','2026-08-20T12:00:00.000Z'),
  ('VJ-2115',3,NULL,'blocked','2026-08-20T12:00:00.000Z'), ('VJ-2115',8,NULL,'blocked','2026-08-20T12:00:00.000Z'), ('VJ-2115',15,NULL,'blocked','2026-08-20T12:00:00.000Z'), ('VJ-2115',24,NULL,'blocked','2026-08-20T12:00:00.000Z');

INSERT INTO operation_settings
  (id, trade_name, cnpj, operational_email, minimum_advance_minutes, booking_limit, updated_at)
VALUES
  ('main', 'VIAJÔ Viagens', '', 'operacao@viajo.local', 30, 42, '2026-08-20T12:00:00.000Z')
ON CONFLICT(id) DO NOTHING;
