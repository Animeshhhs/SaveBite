/*
SaveBite — Seed data (Flyway repeatable migration)

Demo accounts, postings, reservations and forecasting data. Only loaded when DEMO_DATA=true.
Categories, pickup windows and badges come from db/migration/R__reference_data.sql.
Safe to re-run: new rows are inserted and the demo rows are brought up to date.
Prices are in paise (100 = 1 rupee). Pickup times are Indian Standard Time.

Test credentials (all use password "password123"):
- seller1@savebite.test / seller2@savebite.test (SELLER role)
- orgadmin1@savebite.test (ORG_ADMIN role)
- consumer1@savebite.test (ORG_ADMIN role, for second org)
*/

SET LOCAL TIME ZONE 'Asia/Kolkata';

-- 2) User accounts (password = "password123" bcrypt hashed)

INSERT INTO user_account (user_id, email, password_hash, role) VALUES
  ('00000000-0000-0000-0000-000000000001', 'seller1@savebite.test',
   '$2a$10$sPWYMTdumdKYGt9uNpSY3OD3pmHGfYRH7s/2RTUvCIpwLiOLR9jZm', 'SELLER'),
  ('00000000-0000-0000-0000-000000000002', 'seller2@savebite.test',
   '$2a$10$sPWYMTdumdKYGt9uNpSY3OD3pmHGfYRH7s/2RTUvCIpwLiOLR9jZm', 'SELLER'),
  ('00000000-0000-0000-0000-000000000011', 'orgadmin1@savebite.test',
   '$2a$10$sPWYMTdumdKYGt9uNpSY3OD3pmHGfYRH7s/2RTUvCIpwLiOLR9jZm', 'ORG_ADMIN'),
  ('00000000-0000-0000-0000-000000000012', 'consumer1@savebite.test',
   '$2a$10$sPWYMTdumdKYGt9uNpSY3OD3pmHGfYRH7s/2RTUvCIpwLiOLR9jZm', 'ORG_ADMIN')
ON CONFLICT (user_id) DO NOTHING;

-- 3) Sellers + Organisations

INSERT INTO seller (seller_id, user_id, name, location_text, opening_hours_text, contact_stub)
VALUES
  ('80000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001',
   'Magadh Bakery', 'Boring Road, Patna', 'Mon-Sat 07:00-21:00', 'hello@magadhbakery.test'),
  ('80000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000002',
   'Ganga Canteen', 'Kankarbagh, Patna', 'Mon-Sat 11:00-22:00', 'canteen@gangacanteen.test')
ON CONFLICT (seller_id) DO UPDATE SET
  name = EXCLUDED.name,
  location_text = EXCLUDED.location_text,
  opening_hours_text = EXCLUDED.opening_hours_text,
  contact_stub = EXCLUDED.contact_stub;

INSERT INTO organisation (org_id, user_id, name, location_text, billing_email)
VALUES
  ('70000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000011',
   'Asha Shelter Home', 'Patna', 'accounts@ashashelter.test'),
  ('70000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000012',
   'Annapurna Community Fridge', 'Patna', 'accounts@annapurnafridge.test')
ON CONFLICT (org_id) DO UPDATE SET
  name = EXCLUDED.name,
  location_text = EXCLUDED.location_text,
  billing_email = EXCLUDED.billing_email;

INSERT INTO organisation_streak_cache (org_id, current_streak_weeks, best_streak_weeks, last_rescue_week_start)
VALUES
  ('70000000-0000-0000-0000-000000000001', 2, 3, date_trunc('week', now())::date - 7),
  ('70000000-0000-0000-0000-000000000002', 1, 1, date_trunc('week', now())::date)
ON CONFLICT (org_id) DO NOTHING;

INSERT INTO organisation_badge (org_id, badge_id)
VALUES
  ('70000000-0000-0000-0000-000000000001', 'b1111111-1111-1111-1111-111111111111'),
  ('70000000-0000-0000-0000-000000000001', 'b3333333-3333-3333-3333-333333333333')
ON CONFLICT DO NOTHING;

-- 3B) Bad seeds (should fail due to role check triggers)

-- BAD: seller pointing at ORG_ADMIN role
DO $$
BEGIN
  INSERT INTO seller (seller_id, user_id, name)
  VALUES ('80000000-0000-0000-0000-00000000bad1', '00000000-0000-0000-0000-000000000012', 'Wrong Role Seller');
  RAISE NOTICE '[BAD seed] seller role-check unexpectedly inserted.';
EXCEPTION WHEN others THEN
  RAISE NOTICE '[BAD seed expected] seller role-check rejected: %', SQLERRM;
END $$;

-- BAD: organisation pointing at SELLER role
DO $$
BEGIN
  INSERT INTO organisation (org_id, user_id, name)
  VALUES ('70000000-0000-0000-0000-00000000bad2', '00000000-0000-0000-0000-000000000001', 'Wrong Role Org');
  RAISE NOTICE '[BAD seed] organisation role-check unexpectedly inserted.';
EXCEPTION WHEN others THEN
  RAISE NOTICE '[BAD seed expected] organisation role-check rejected: %', SQLERRM;
END $$;

-- 4) Bundle postings

INSERT INTO bundle_posting (
  posting_id, seller_id, category_id, window_id,
  title, description, allergens_text,
  pickup_start_at, pickup_end_at,
  quantity_total, quantity_reserved,
  price_cents, discount_pct, estimated_weight_grams,
  status, food_type
) VALUES
  -- Seller 1 / Bakery / 17-18
  ('60000000-0000-0000-0000-000000000001','80000000-0000-0000-0000-000000000001','11111111-1111-1111-1111-111111111111','aaaaaaa3-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
   'Mixed Bakery Bag','Pav, bread and cream rolls. Usually 8-12 items.','gluten, milk, egg',
   date_trunc('week', now()) + interval '8 days' + time '17:00',
   date_trunc('week', now()) + interval '8 days' + time '18:00',
   6, 0, 18000, 40, 2500, 'ACTIVE', 'EGG'),

  -- Seller 1 / Produce / 12-14
  ('60000000-0000-0000-0000-000000000003','80000000-0000-0000-0000-000000000001','33333333-3333-3333-3333-333333333333','aaaaaaa2-aaaa-aaaa-aaaa-aaaaaaaaaaa2',
   'Sabzi Box','Mixed vegetables and fruit. Good for community kitchens.','',
   date_trunc('week', now()) + interval '9 days' + time '12:00',
   date_trunc('week', now()) + interval '9 days' + time '14:00',
   5, 0, 15000, 25, 4000, 'ACTIVE', 'VEG'),

  -- Seller 1 / Dairy / 07-09
  ('60000000-0000-0000-0000-000000000004','80000000-0000-0000-0000-000000000001','44444444-4444-4444-4444-444444444444','aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
   'Dairy Rescue Pack','Curd, paneer and milk close to their use-by date.','milk',
   date_trunc('week', now()) + interval '10 days' + time '07:00',
   date_trunc('week', now()) + interval '10 days' + time '09:00',
   4, 0, 16000, 20, 3500, 'ACTIVE', 'VEG'),

  -- Seller 2 / Hot Meals / 18-19:30
  ('60000000-0000-0000-0000-000000000002','80000000-0000-0000-0000-000000000002','22222222-2222-2222-2222-222222222222','aaaaaaa4-aaaa-aaaa-aaaa-aaaaaaaaaaa4',
   'Thali Meal Boxes','Roti, rice, dal and sabzi from the dinner service. Changes daily.','gluten, milk, may contain nuts',
   date_trunc('week', now()) + interval '8 days' + time '18:00',
   date_trunc('week', now()) + interval '8 days' + time '19:30',
   5, 0, 22000, 30, 6000, 'ACTIVE', 'VEG'),

  -- Seller 2 / Hot Meals / 12-14 (lunch)
  ('60000000-0000-0000-0000-000000000005','80000000-0000-0000-0000-000000000002','22222222-2222-2222-2222-222222222222','aaaaaaa2-aaaa-aaaa-aaaa-aaaaaaaaaaa2',
   'Chicken Biryani Boxes','Surplus from the lunch service.','milk, may contain nuts',
   date_trunc('week', now()) + interval '9 days' + time '12:00',
   date_trunc('week', now()) + interval '9 days' + time '14:00',
   4, 0, 24000, 15, 5000, 'ACTIVE', 'NON_VEG'),

  -- A DRAFT posting (should not be reservable)
  ('60000000-0000-0000-0000-000000000006','80000000-0000-0000-0000-000000000002','11111111-1111-1111-1111-111111111111','aaaaaaa3-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
   'Draft Bakery Bag','Not live yet.','gluten',
   date_trunc('week', now()) + interval '11 days' + time '17:00',
   date_trunc('week', now()) + interval '11 days' + time '18:00',
   8, 0, 15000, 10, 1500, 'DRAFT', 'VEG')
ON CONFLICT (posting_id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  allergens_text = EXCLUDED.allergens_text,
  quantity_total = GREATEST(EXCLUDED.quantity_total, bundle_posting.quantity_reserved),
  price_cents = EXCLUDED.price_cents,
  food_type = EXCLUDED.food_type,
  pickup_start_at = EXCLUDED.pickup_start_at,
  pickup_end_at = EXCLUDED.pickup_end_at;

-- 4B) Bad posting seeds

-- BAD: pickup_end_at <= pickup_start_at
DO $$
BEGIN
  INSERT INTO bundle_posting (
    posting_id, seller_id, category_id, window_id,
    title, pickup_start_at, pickup_end_at,
    quantity_total, price_cents, discount_pct, status
  ) VALUES (
    '60000000-0000-0000-0000-00000000bad3',
    '80000000-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'aaaaaaa3-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
    'Bad Pickup Window',
    now() + interval '10 days',
    now() + interval '10 days' - interval '1 hour',
    5, 200, 10, 'ACTIVE'
  );
  RAISE NOTICE '[BAD seed] bundle_posting pickup order unexpectedly inserted.';
EXCEPTION WHEN others THEN
  RAISE NOTICE '[BAD seed expected] bundle_posting pickup order rejected: %', SQLERRM;
END $$;

-- BAD: discount out of range
DO $$
BEGIN
  INSERT INTO bundle_posting (
    posting_id, seller_id, category_id, window_id,
    title, pickup_start_at, pickup_end_at,
    quantity_total, price_cents, discount_pct, status
  ) VALUES (
    '60000000-0000-0000-0000-00000000bad4',
    '80000000-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'aaaaaaa3-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
    'Bad Discount',
    now() + interval '12 days',
    now() + interval '12 days' + interval '1 hour',
    5, 200, 999, 'ACTIVE'
  );
  RAISE NOTICE '[BAD seed] bundle_posting discount unexpectedly inserted.';
EXCEPTION WHEN others THEN
  RAISE NOTICE '[BAD seed expected] bundle_posting discount rejected: %', SQLERRM;
END $$;

-- 5) Reservations

-- The stock trigger fires even when ON CONFLICT skips a row, so check first
DO $$
BEGIN
IF NOT EXISTS (SELECT 1 FROM reservation WHERE reservation_id = '50000000-0000-0000-0000-000000000001') THEN
INSERT INTO reservation (
  reservation_id, posting_id, org_id, reserved_by_user_id,
  status, claim_code_hash, claim_code_last4
) VALUES
  ('50000000-0000-0000-0000-000000000001','60000000-0000-0000-0000-000000000001','70000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000011',
   'RESERVED', crypt('SAVE-1234-AAAA', gen_salt('bf')), 'AAAA'),
  ('50000000-0000-0000-0000-000000000002','60000000-0000-0000-0000-000000000001','70000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000012',
   'RESERVED', crypt('SAVE-5678-BBBB', gen_salt('bf')), 'BBBB'),
  ('50000000-0000-0000-0000-000000000003','60000000-0000-0000-0000-000000000002','70000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000011',
   'RESERVED', crypt('SAVE-9999-CCCC', gen_salt('bf')), 'CCCC'),
  ('50000000-0000-0000-0000-000000000004','60000000-0000-0000-0000-000000000003','70000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000012',
   'RESERVED', crypt('SAVE-0000-DDDD', gen_salt('bf')), 'DDDD')
ON CONFLICT (reservation_id) DO NOTHING;
END IF;
END $$;

-- Mark one as collected
UPDATE reservation
SET status = 'COLLECTED', collected_at = now() - interval '2 days'
WHERE reservation_id = '50000000-0000-0000-0000-000000000001'
  AND status = 'RESERVED';

INSERT INTO reservation_status_history (history_id, reservation_id, changed_by_user_id, old_status, new_status)
VALUES ('51000000-0000-0000-0000-000000000001','50000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000011','RESERVED','COLLECTED')
ON CONFLICT (history_id) DO NOTHING;

INSERT INTO rescue_event (event_id, org_id, reservation_id, collected_at, meals_estimate, co2e_estimate_grams)
VALUES ('40000000-0000-0000-0000-000000000001','70000000-0000-0000-0000-000000000001','50000000-0000-0000-0000-000000000001',
  now() - interval '2 days', 10, 4200)
ON CONFLICT (event_id) DO NOTHING;

-- Cancel one (tests decrement trigger)
UPDATE reservation
SET status = 'CANCELLED', cancelled_at = now() - interval '1 day'
WHERE reservation_id = '50000000-0000-0000-0000-000000000002'
  AND status = 'RESERVED';

INSERT INTO reservation_status_history (history_id, reservation_id, changed_by_user_id, old_status, new_status)
VALUES ('51000000-0000-0000-0000-000000000002','50000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000011','RESERVED','CANCELLED')
ON CONFLICT (history_id) DO NOTHING;

-- 5B) Bad reservation seeds

-- BAD: reserve a DRAFT posting
DO $$
BEGIN
  INSERT INTO reservation (
    reservation_id, posting_id, org_id, reserved_by_user_id,
    status, claim_code_hash, claim_code_last4
  ) VALUES (
    '50000000-0000-0000-0000-00000000bad5',
    '60000000-0000-0000-0000-000000000006',
    '70000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000011',
    'RESERVED',
    crypt('SAVE-BAD-DRAFT', gen_salt('bf')),
    'RAFT'
  );
  RAISE NOTICE '[BAD seed] reservation on DRAFT unexpectedly inserted.';
EXCEPTION WHEN others THEN
  RAISE NOTICE '[BAD seed expected] reservation on DRAFT rejected: %', SQLERRM;
END $$;

-- BAD: rescue_event without COLLECTED reservation
DO $$
BEGIN
  INSERT INTO rescue_event (event_id, org_id, reservation_id, meals_estimate, co2e_estimate_grams)
  VALUES ('40000000-0000-0000-0000-00000000bad6','70000000-0000-0000-0000-000000000001','50000000-0000-0000-0000-000000000003',5,2000);
  RAISE NOTICE '[BAD seed] rescue_event without collected unexpectedly inserted.';
EXCEPTION WHEN others THEN
  RAISE NOTICE '[BAD seed expected] rescue_event requires collected rejected: %', SQLERRM;
END $$;

-- Oversell test: tiny posting
INSERT INTO bundle_posting (
  posting_id, seller_id, category_id, window_id,
  title, pickup_start_at, pickup_end_at,
  quantity_total, price_cents, discount_pct, status, food_type
) VALUES (
  '60000000-0000-0000-0000-000000000007',
  '80000000-0000-0000-0000-000000000001',
  '11111111-1111-1111-1111-111111111111',
  'aaaaaaa3-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
  'Single Paratha Pack',
  date_trunc('week', now()) + interval '12 days' + time '17:00',
  date_trunc('week', now()) + interval '12 days' + time '18:00',
  1, 8000, 10, 'ACTIVE', 'VEG'
)
ON CONFLICT (posting_id) DO UPDATE SET
  title = EXCLUDED.title,
  price_cents = EXCLUDED.price_cents,
  food_type = EXCLUDED.food_type,
  pickup_start_at = EXCLUDED.pickup_start_at,
  pickup_end_at = EXCLUDED.pickup_end_at;

DO $$
BEGIN
IF NOT EXISTS (SELECT 1 FROM reservation WHERE reservation_id = '50000000-0000-0000-0000-000000000008') THEN
INSERT INTO reservation (
  reservation_id, posting_id, org_id, reserved_by_user_id,
  status, claim_code_hash, claim_code_last4
) VALUES (
  '50000000-0000-0000-0000-000000000008',
  '60000000-0000-0000-0000-000000000007',
  '70000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000011',
  'RESERVED',
  crypt('SAVE-TINY-1111', gen_salt('bf')),
  '1111'
)
ON CONFLICT (reservation_id) DO NOTHING;
END IF;
END $$;

-- BAD: second reservation should fail (sold out)
DO $$
BEGIN
  INSERT INTO reservation (
    reservation_id, posting_id, org_id, reserved_by_user_id,
    status, claim_code_hash, claim_code_last4
  ) VALUES (
    '50000000-0000-0000-0000-00000000bad7',
    '60000000-0000-0000-0000-000000000007',
    '70000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000012',
    'RESERVED',
    crypt('SAVE-TINY-2222', gen_salt('bf')),
    '2222'
  );
  RAISE NOTICE '[BAD seed] oversell unexpectedly inserted.';
EXCEPTION WHEN others THEN
  RAISE NOTICE '[BAD seed expected] oversell rejected: %', SQLERRM;
END $$;

-- 6) Forecasting: demand observations (12 weeks)

-- Seller 1: Bakery, 17-18, discount 40
INSERT INTO demand_observation (
  obs_id, seller_id, category_id, window_id,
  date, day_of_week, discount_pct, weather_flag,
  observed_reservations, observed_no_show_rate
) VALUES
  ('d0000000-0000-0000-0000-000000000001','80000000-0000-0000-0000-000000000001','11111111-1111-1111-1111-111111111111','aaaaaaa3-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
   (current_date - 84), EXTRACT(ISODOW FROM (current_date - 84))::int, 40, true,  8, 0.20),
  ('d0000000-0000-0000-0000-000000000002','80000000-0000-0000-0000-000000000001','11111111-1111-1111-1111-111111111111','aaaaaaa3-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
   (current_date - 77), EXTRACT(ISODOW FROM (current_date - 77))::int, 40, false, 10, 0.15),
  ('d0000000-0000-0000-0000-000000000003','80000000-0000-0000-0000-000000000001','11111111-1111-1111-1111-111111111111','aaaaaaa3-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
   (current_date - 70), EXTRACT(ISODOW FROM (current_date - 70))::int, 40, true,  9, 0.19),
  ('d0000000-0000-0000-0000-000000000004','80000000-0000-0000-0000-000000000001','11111111-1111-1111-1111-111111111111','aaaaaaa3-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
   (current_date - 63), EXTRACT(ISODOW FROM (current_date - 63))::int, 40, false, 11, 0.14),
  ('d0000000-0000-0000-0000-000000000005','80000000-0000-0000-0000-000000000001','11111111-1111-1111-1111-111111111111','aaaaaaa3-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
   (current_date - 56), EXTRACT(ISODOW FROM (current_date - 56))::int, 40, false, 12, 0.13),
  ('d0000000-0000-0000-0000-000000000006','80000000-0000-0000-0000-000000000001','11111111-1111-1111-1111-111111111111','aaaaaaa3-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
   (current_date - 49), EXTRACT(ISODOW FROM (current_date - 49))::int, 40, true,  10, 0.17),
  ('d0000000-0000-0000-0000-000000000007','80000000-0000-0000-0000-000000000001','11111111-1111-1111-1111-111111111111','aaaaaaa3-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
   (current_date - 42), EXTRACT(ISODOW FROM (current_date - 42))::int, 40, false, 13, 0.12),
  ('d0000000-0000-0000-0000-000000000008','80000000-0000-0000-0000-000000000001','11111111-1111-1111-1111-111111111111','aaaaaaa3-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
   (current_date - 35), EXTRACT(ISODOW FROM (current_date - 35))::int, 40, false, 14, 0.11),
  ('d0000000-0000-0000-0000-000000000009','80000000-0000-0000-0000-000000000001','11111111-1111-1111-1111-111111111111','aaaaaaa3-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
   (current_date - 28), EXTRACT(ISODOW FROM (current_date - 28))::int, 40, true,  12, 0.15),
  ('d0000000-0000-0000-0000-000000000010','80000000-0000-0000-0000-000000000001','11111111-1111-1111-1111-111111111111','aaaaaaa3-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
   (current_date - 21), EXTRACT(ISODOW FROM (current_date - 21))::int, 40, false, 15, 0.10),
  ('d0000000-0000-0000-0000-000000000011','80000000-0000-0000-0000-000000000001','11111111-1111-1111-1111-111111111111','aaaaaaa3-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
   (current_date - 14), EXTRACT(ISODOW FROM (current_date - 14))::int, 40, false, 16, 0.09),
  ('d0000000-0000-0000-0000-000000000012','80000000-0000-0000-0000-000000000001','11111111-1111-1111-1111-111111111111','aaaaaaa3-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
   (current_date - 7),  EXTRACT(ISODOW FROM (current_date - 7))::int,  40, false, 17, 0.08)
ON CONFLICT DO NOTHING;

-- Seller 2: Hot meals, 18-19:30, discount 30
INSERT INTO demand_observation (
  obs_id, seller_id, category_id, window_id,
  date, day_of_week, discount_pct, weather_flag,
  observed_reservations, observed_no_show_rate
) VALUES
  ('d0000000-0000-0000-0000-000000000101','80000000-0000-0000-0000-000000000002','22222222-2222-2222-2222-222222222222','aaaaaaa4-aaaa-aaaa-aaaa-aaaaaaaaaaa4',
   (current_date - 84), EXTRACT(ISODOW FROM (current_date - 84))::int, 30, true,  13, 0.32),
  ('d0000000-0000-0000-0000-000000000102','80000000-0000-0000-0000-000000000002','22222222-2222-2222-2222-222222222222','aaaaaaa4-aaaa-aaaa-aaaa-aaaaaaaaaaa4',
   (current_date - 77), EXTRACT(ISODOW FROM (current_date - 77))::int, 30, false, 16, 0.25),
  ('d0000000-0000-0000-0000-000000000103','80000000-0000-0000-0000-000000000002','22222222-2222-2222-2222-222222222222','aaaaaaa4-aaaa-aaaa-aaaa-aaaaaaaaaaa4',
   (current_date - 70), EXTRACT(ISODOW FROM (current_date - 70))::int, 30, true,  14, 0.30),
  ('d0000000-0000-0000-0000-000000000104','80000000-0000-0000-0000-000000000002','22222222-2222-2222-2222-222222222222','aaaaaaa4-aaaa-aaaa-aaaa-aaaaaaaaaaa4',
   (current_date - 63), EXTRACT(ISODOW FROM (current_date - 63))::int, 30, false, 17, 0.24),
  ('d0000000-0000-0000-0000-000000000105','80000000-0000-0000-0000-000000000002','22222222-2222-2222-2222-222222222222','aaaaaaa4-aaaa-aaaa-aaaa-aaaaaaaaaaa4',
   (current_date - 56), EXTRACT(ISODOW FROM (current_date - 56))::int, 30, false, 19, 0.22),
  ('d0000000-0000-0000-0000-000000000106','80000000-0000-0000-0000-000000000002','22222222-2222-2222-2222-222222222222','aaaaaaa4-aaaa-aaaa-aaaa-aaaaaaaaaaa4',
   (current_date - 49), EXTRACT(ISODOW FROM (current_date - 49))::int, 30, true,  16, 0.28),
  ('d0000000-0000-0000-0000-000000000107','80000000-0000-0000-0000-000000000002','22222222-2222-2222-2222-222222222222','aaaaaaa4-aaaa-aaaa-aaaa-aaaaaaaaaaa4',
   (current_date - 42), EXTRACT(ISODOW FROM (current_date - 42))::int, 30, false, 20, 0.20),
  ('d0000000-0000-0000-0000-000000000108','80000000-0000-0000-0000-000000000002','22222222-2222-2222-2222-222222222222','aaaaaaa4-aaaa-aaaa-aaaa-aaaaaaaaaaa4',
   (current_date - 35), EXTRACT(ISODOW FROM (current_date - 35))::int, 30, false, 21, 0.19),
  ('d0000000-0000-0000-0000-000000000109','80000000-0000-0000-0000-000000000002','22222222-2222-2222-2222-222222222222','aaaaaaa4-aaaa-aaaa-aaaa-aaaaaaaaaaa4',
   (current_date - 28), EXTRACT(ISODOW FROM (current_date - 28))::int, 30, true,  18, 0.26),
  ('d0000000-0000-0000-0000-000000000110','80000000-0000-0000-0000-000000000002','22222222-2222-2222-2222-222222222222','aaaaaaa4-aaaa-aaaa-aaaa-aaaaaaaaaaa4',
   (current_date - 21), EXTRACT(ISODOW FROM (current_date - 21))::int, 30, false, 22, 0.18),
  ('d0000000-0000-0000-0000-000000000111','80000000-0000-0000-0000-000000000002','22222222-2222-2222-2222-222222222222','aaaaaaa4-aaaa-aaaa-aaaa-aaaaaaaaaaa4',
   (current_date - 14), EXTRACT(ISODOW FROM (current_date - 14))::int, 30, false, 23, 0.17),
  ('d0000000-0000-0000-0000-000000000112','80000000-0000-0000-0000-000000000002','22222222-2222-2222-2222-222222222222','aaaaaaa4-aaaa-aaaa-aaaa-aaaaaaaaaaa4',
   (current_date - 7),  EXTRACT(ISODOW FROM (current_date - 7))::int,  30, false, 24, 0.16)
ON CONFLICT DO NOTHING;

-- BAD: day_of_week out of range
DO $$
BEGIN
  INSERT INTO demand_observation (
    obs_id, seller_id, category_id, window_id,
    date, day_of_week, discount_pct, weather_flag,
    observed_reservations, observed_no_show_rate
  ) VALUES (
    'd0000000-0000-0000-0000-00000000bad8',
    '80000000-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'aaaaaaa3-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
    current_date - 3, 9, 40, false, 10, 0.12
  );
  RAISE NOTICE '[BAD seed] demand_observation bad day_of_week unexpectedly inserted.';
EXCEPTION WHEN others THEN
  RAISE NOTICE '[BAD seed expected] demand_observation bad day_of_week rejected: %', SQLERRM;
END $$;

-- 7) Forecast runs + outputs

INSERT INTO forecast_run (
  run_id, model_name, params_json, train_start, train_end, eval_start, eval_end, metrics_json
) VALUES
  ('f0000000-0000-0000-0000-000000000001','baseline_moving_average_4w',
   '{"window_weeks":4,"target":"observed_reservations"}',
   current_date - 84, current_date - 15,
   current_date - 14, current_date - 1,
   '{"MAE_reservations":1.9,"RMSE_reservations":2.4,"Brier_no_show":0.078}'),
  ('f0000000-0000-0000-0000-000000000002','baseline_seasonal_naive_isodow',
   '{"season":"isodow","target":"observed_reservations"}',
   current_date - 84, current_date - 15,
   current_date - 14, current_date - 1,
   '{"MAE_reservations":1.6,"RMSE_reservations":2.1,"Brier_no_show":0.074}'),
  ('f0000000-0000-0000-0000-000000000003','chosen_poisson_glm_plus_no_show_logit',
   '{"features":["isodow","window_id","seller_id","category_id","weather_flag","discount_pct"],"regularization":"l2"}',
   current_date - 84, current_date - 15,
   current_date - 14, current_date - 1,
   '{"MAE_reservations":1.2,"RMSE_reservations":1.7,"Brier_no_show":0.061}')
ON CONFLICT (run_id) DO NOTHING;

INSERT INTO forecast_output (
  output_id, run_id, posting_id,
  predicted_reservations, predicted_no_show_prob, confidence, rationale_text
) VALUES
  ('fa000000-0000-0000-0000-000000000001','f0000000-0000-0000-0000-000000000003','60000000-0000-0000-0000-000000000001',
   12.3, 0.14, 0.74,
   'Uses seller+window+day-of-week history (12 weeks). Tuesday 17:00-18:00 is trending up. Weather=false + 40% discount boosts demand. Recommend post ~12 (not 18) to avoid leftovers; confidence moderate (limited history).'),
  ('fa000000-0000-0000-0000-000000000002','f0000000-0000-0000-0000-000000000003','60000000-0000-0000-0000-000000000002',
   20.2, 0.21, 0.70,
   'Hot meals show higher no-show rates in 18:00-19:30. With 30% discount and Weather=false demand is strong but no-shows ~0.2. Recommend post 20-21 (not 25) unless reminders/shorter window; confidence moderate.'),
  ('fa000000-0000-0000-0000-000000000003','f0000000-0000-0000-0000-000000000003','60000000-0000-0000-0000-000000000003',
   7.4, 0.10, 0.62,
   'Produce at lunchtime sells steadily. Low no-show historically. Recommend post 7-8 bundles; confidence ok.'),
  ('fa000000-0000-0000-0000-000000000004','f0000000-0000-0000-0000-000000000003','60000000-0000-0000-0000-000000000004',
   6.1, 0.08, 0.58,
   'Early dairy pickups have lower demand. Recommend smaller quantity or higher discount; confidence medium-low.')
ON CONFLICT (output_id) DO NOTHING;

-- Baseline outputs for comparison
INSERT INTO forecast_output (
  output_id, run_id, posting_id,
  predicted_reservations, predicted_no_show_prob, confidence, rationale_text
) VALUES
  ('fa000000-0000-0000-0000-000000000101','f0000000-0000-0000-0000-000000000001','60000000-0000-0000-0000-000000000001',
   11.5, 0.15, 0.55,'Moving average (4w) on same seller/category/window. No-show prob = recent mean.'),
  ('fa000000-0000-0000-0000-000000000102','f0000000-0000-0000-0000-000000000002','60000000-0000-0000-0000-000000000001',
   14.0, 0.12, 0.52,'Seasonal naive: last value for same ISO day-of-week bucket. No-show prob = last observed.')
ON CONFLICT (output_id) DO NOTHING;

-- BAD: forecast_output pointing at missing posting_id
DO $$
BEGIN
  INSERT INTO forecast_output (
    output_id, run_id, posting_id,
    predicted_reservations, predicted_no_show_prob, confidence, rationale_text
  ) VALUES (
    'fa000000-0000-0000-0000-00000000bad9',
    'f0000000-0000-0000-0000-000000000003',
    '66666666-6666-6666-6666-666666666666',
    10.0, 0.1, 0.5, 'Should fail FK.'
  );
  RAISE NOTICE '[BAD seed] forecast_output FK unexpectedly inserted.';
EXCEPTION WHEN others THEN
  RAISE NOTICE '[BAD seed expected] forecast_output FK rejected: %', SQLERRM;
END $$;

-- 8) Seller weekly metrics

INSERT INTO seller_metrics_weekly (
  seller_id, week_start,
  posted_count, reserved_count, collected_count, no_show_count, expired_count,
  sell_through_rate, waste_avoided_grams
) VALUES
  ('80000000-0000-0000-0000-000000000001', date_trunc('week', now())::date - 14, 3, 22, 18, 2, 2, 0.82, 12000),
  ('80000000-0000-0000-0000-000000000001', date_trunc('week', now())::date - 7,  3, 25, 21, 1, 3, 0.84, 13500),
  ('80000000-0000-0000-0000-000000000002', date_trunc('week', now())::date - 14, 3, 30, 24, 4, 2, 0.80, 21000),
  ('80000000-0000-0000-0000-000000000002', date_trunc('week', now())::date - 7,  3, 33, 27, 3, 3, 0.82, 22500)
ON CONFLICT DO NOTHING;

-- 9) Forecast actions (sellers recording what they did based on recommendations)

INSERT INTO forecast_action (action_id, seller_id, posting_id, action_type, notes, created_at) VALUES
  ('fc000000-0000-0000-0000-000000000001', '80000000-0000-0000-0000-000000000001', '60000000-0000-0000-0000-000000000001',
   'REDUCED_QUANTITY', 'Reduced bakery bundle from 18 to 12 based on demand forecast', NOW() - INTERVAL '5 days'),
  ('fc000000-0000-0000-0000-000000000002', '80000000-0000-0000-0000-000000000001', '60000000-0000-0000-0000-000000000002',
   'ADJUSTED_DISCOUNT', 'Increased discount from 30% to 40% on hot meals to improve sell-through', NOW() - INTERVAL '3 days'),
  ('fc000000-0000-0000-0000-000000000003', '80000000-0000-0000-0000-000000000001', NULL,
   'CHANGED_WINDOW', 'Shifted produce bundles from morning to lunch window after seeing higher demand', NOW() - INTERVAL '1 day'),
  ('fc000000-0000-0000-0000-000000000004', '80000000-0000-0000-0000-000000000002', '60000000-0000-0000-0000-000000000005',
   'REDUCED_QUANTITY', 'Cut lunch posting from 15 to 10 per forecast recommendation', NOW() - INTERVAL '2 days')
ON CONFLICT (action_id) DO NOTHING;

-- Extra sellers and orgs
DO $$
DECLARE
  seller_names TEXT[] := ARRAY[
    'Gulab Sweets','Sagar Tiffin House','Chowpatty Snacks','Rajdhani Rasoi','Nukkad Dhaba',
    'Malleshwaram Darshini','Lakeview Cafe','Nawabi Dastarkhwan','Marina Tiffin Centre','Adyar Greens',
    'Hooghly Mishti Ghar','Park Circus Kitchen','Pink City Bhojanalaya','Sabarmati Farsan','Backwater Kitchen',
    'Gomti Dairy','Deccan Vada Pav','Lake City Bakery','Brahmaputra Fresh','Punjab Di Rasoi',
    'Kalinga Kitchen','Doon Valley Bakes','Falgu Fruit Mart'
  ];
  seller_locations TEXT[] := ARRAY[
    'Bandra, Mumbai','Dadar, Mumbai','Andheri, Mumbai','Connaught Place, New Delhi','Lajpat Nagar, Delhi',
    'Malleshwaram, Bengaluru','Koramangala, Bengaluru','Banjara Hills, Hyderabad','Mylapore, Chennai','Adyar, Chennai',
    'Salt Lake, Kolkata','Park Circus, Kolkata','C Scheme, Jaipur','Navrangpura, Ahmedabad','Fort Kochi, Kochi',
    'Hazratganj, Lucknow','Shivajinagar, Pune','Arera Colony, Bhopal','Fancy Bazar, Guwahati','Sector 17, Chandigarh',
    'Saheed Nagar, Bhubaneswar','Rajpur Road, Dehradun','Bodh Gaya Road, Gaya'
  ];
  org_names TEXT[] := ARRAY[
    'Saathi Food Bank','Umeed Night Shelter','Seva Community Kitchen','Nayi Disha Children''s Home',
    'Sneh Old Age Home','Prayas Student Kitchen'
  ];
  org_locations TEXT[] := ARRAY['Mumbai','Delhi','Bengaluru','Kolkata','Chennai','Hyderabad'];
  v_user_id UUID;
  v_seller_id UUID;
  v_org_id UUID;
BEGIN
  FOR i IN 1..23 LOOP
    v_user_id := md5('seed-seller-user-' || i)::uuid;
    v_seller_id := md5('seed-seller-' || i)::uuid;

    INSERT INTO user_account (user_id, email, password_hash, role)
    VALUES (v_user_id, 'seller' || (i + 2) || '@savebite.test',
            '$2a$10$sPWYMTdumdKYGt9uNpSY3OD3pmHGfYRH7s/2RTUvCIpwLiOLR9jZm', 'SELLER')
    ON CONFLICT (email) DO NOTHING;

    IF FOUND THEN
      INSERT INTO seller (seller_id, user_id, name, location_text, contact_stub)
      VALUES (v_seller_id, v_user_id, seller_names[i], seller_locations[i],
              lower(replace(seller_names[i], ' ', '')) || '@savebite.test')
      ON CONFLICT (seller_id) DO NOTHING;
    ELSE
      UPDATE seller
      SET name = seller_names[i], location_text = seller_locations[i],
          contact_stub = lower(replace(seller_names[i], ' ', '')) || '@savebite.test'
      WHERE seller_id = v_seller_id;
    END IF;
  END LOOP;

  FOR i IN 1..6 LOOP
    v_user_id := md5('seed-org-user-' || i)::uuid;
    v_org_id := md5('seed-org-' || i)::uuid;

    INSERT INTO user_account (user_id, email, password_hash, role)
    VALUES (v_user_id, 'org' || (i + 2) || '@savebite.test',
            '$2a$10$sPWYMTdumdKYGt9uNpSY3OD3pmHGfYRH7s/2RTUvCIpwLiOLR9jZm', 'ORG_ADMIN')
    ON CONFLICT (email) DO NOTHING;

    IF FOUND THEN
      INSERT INTO organisation (org_id, user_id, name, location_text, billing_email)
      VALUES (v_org_id, v_user_id, org_names[i], org_locations[i],
              'accounts' || (i + 2) || '@savebite.test')
      ON CONFLICT (org_id) DO NOTHING;
    ELSE
      UPDATE organisation
      SET name = org_names[i], location_text = org_locations[i],
          billing_email = 'accounts' || (i + 2) || '@savebite.test'
      WHERE org_id = v_org_id;
    END IF;
  END LOOP;
END $$;

-- Disable triggers so we can insert historical data without capacity checks
ALTER TABLE reservation DISABLE TRIGGER reservation_capacity_on_insert;
ALTER TABLE reservation DISABLE TRIGGER reservation_capacity_on_update;
ALTER TABLE rescue_event DISABLE TRIGGER rescue_event_requires_collected;

DO $$
DECLARE
  v_sellers UUID[];
  v_windows UUID[];
  v_orgs UUID[];
  v_posting_id UUID;
  v_reservation_id UUID;
  v_window UUID;
  v_day DATE;
  v_item INT;
  v_titles TEXT[] := ARRAY[
    'Roti Sabzi Packs','Veg Pulao Portions','Chicken Biryani Portions','Egg Curry and Rice',
    'Bread and Pav Box','Mixed Pastry Box','Vegetable Crate','Ripe Fruit Box',
    'Curd and Paneer Pack','Samosa Kachori Box','Idli Vada Packs','Lassi and Chaas Bottles'
  ];
  v_descriptions TEXT[] := ARRAY[
    'Rotis with the day''s sabzi, packed hot.','Cooked today. Each portion feeds one.',
    'Surplus from a catering order, packed today.','Home-style egg curry with steamed rice.',
    'Unsold bread and pav from today''s bake.','Assorted pastries and cream rolls.',
    'Mixed seasonal vegetables that need cooking soon.','Ripe seasonal fruit, best eaten today or tomorrow.',
    'Close to the use-by date. Keep refrigerated.','Fried this afternoon.',
    'Steamed idlis and vadas with chutney.','Bottled today. Keep refrigerated.'
  ];
  v_allergens TEXT[] := ARRAY[
    'gluten','may contain nuts','milk, may contain nuts','egg',
    'gluten, milk','gluten, milk, egg','','',
    'milk','gluten','may contain mustard','milk'
  ];
  v_food_types TEXT[] := ARRAY[
    'VEG','VEG','NON_VEG','EGG','VEG','EGG','VEG','VEG','VEG','VEG','VEG','VEG'
  ];
  v_item_categories TEXT[] := ARRAY[
    'Hot Meals','Hot Meals','Hot Meals','Hot Meals','Bakery','Bakery',
    'Produce','Produce','Dairy','Snacks','Snacks','Drinks'
  ];
  v_prices INT[] := ARRAY[12000,14000,22000,15000,9000,18000,16000,14000,17000,10000,11000,8000];
  v_posting_ids UUID[] := ARRAY[]::UUID[];
  v_count INT;
  v_status TEXT;
BEGIN
  -- Only the demo accounts above, so a re-run never adds postings to real sellers
  SELECT array_agg(seller_id ORDER BY seller_id) INTO v_sellers FROM seller
  WHERE seller_id IN ('80000000-0000-0000-0000-000000000001', '80000000-0000-0000-0000-000000000002')
     OR seller_id IN (SELECT md5('seed-seller-' || n)::uuid FROM generate_series(1, 23) n);
  SELECT array_agg(window_id ORDER BY start_time) INTO v_windows FROM pickup_window;
  SELECT array_agg(org_id ORDER BY org_id) INTO v_orgs FROM organisation
  WHERE org_id IN ('70000000-0000-0000-0000-000000000001', '70000000-0000-0000-0000-000000000002')
     OR org_id IN (SELECT md5('seed-org-' || n)::uuid FROM generate_series(1, 6) n);

  -- 10 postings per seller
  FOR i IN 1..array_length(v_sellers, 1) LOOP
    FOR j IN 1..10 LOOP
      v_posting_id := md5('seed-posting-' || i || '-' || j)::uuid;

      v_item := 1 + ((i * 3 + j) % array_length(v_titles, 1));
      v_window := v_windows[1 + ((i + j * 3) % array_length(v_windows, 1))];
      -- Postings 1-4 are past weeks; 5 onwards are today and the next few days
      v_day := current_date + CASE WHEN j < 5 THEN (j - 5) * 7 ELSE j - 5 END;

      INSERT INTO bundle_posting (
        posting_id, seller_id, category_id, window_id,
        title, description, allergens_text, food_type,
        pickup_start_at, pickup_end_at,
        quantity_total, quantity_reserved,
        price_cents, discount_pct, estimated_weight_grams,
        status, created_at
      )
      SELECT
        v_posting_id,
        v_sellers[i],
        (SELECT category_id FROM category WHERE name = v_item_categories[v_item]),
        v_window,
        v_titles[v_item], v_descriptions[v_item], v_allergens[v_item], v_food_types[v_item],
        v_day + w.start_time, v_day + w.end_time,
        3 + (i * j % 7), 0,
        v_prices[v_item], 20 + (j * 5 % 45),
        1000 + (j * 300),
        CASE WHEN j <= 8 THEN 'ACTIVE' WHEN j = 9 THEN 'CLOSED' ELSE 'DRAFT' END,
        now() - ((12 - j) || ' days')::interval
      FROM pickup_window w WHERE w.window_id = v_window
      ON CONFLICT (posting_id) DO UPDATE SET
        category_id = EXCLUDED.category_id,
        window_id = EXCLUDED.window_id,
        title = EXCLUDED.title,
        description = EXCLUDED.description,
        allergens_text = EXCLUDED.allergens_text,
        food_type = EXCLUDED.food_type,
        pickup_start_at = EXCLUDED.pickup_start_at,
        pickup_end_at = EXCLUDED.pickup_end_at,
        quantity_total = GREATEST(EXCLUDED.quantity_total, bundle_posting.quantity_reserved),
        price_cents = EXCLUDED.price_cents,
        discount_pct = EXCLUDED.discount_pct;

      v_posting_ids := array_append(v_posting_ids, v_posting_id);
    END LOOP;
  END LOOP;

  -- Reservations with a mix of statuses
  FOR i IN 1..400 LOOP
    v_reservation_id := md5('seed-reservation-' || i)::uuid;

    IF i <= 200 THEN v_status := 'COLLECTED';
    ELSIF i <= 280 THEN v_status := 'NO_SHOW';
    ELSIF i <= 330 THEN v_status := 'EXPIRED';
    ELSIF i <= 380 THEN v_status := 'CANCELLED';
    ELSE v_status := 'RESERVED';
    END IF;

    INSERT INTO reservation (
      reservation_id, posting_id, org_id,
      status, claim_code_hash, claim_code_last4,
      reserved_at, collected_at, no_show_marked_at, expired_marked_at, cancelled_at
    ) VALUES (
      v_reservation_id,
      v_posting_ids[1 + (i % array_length(v_posting_ids, 1))],
      v_orgs[1 + (i % array_length(v_orgs, 1))],
      v_status,
      crypt('SEED-' || i, gen_salt('bf')),
      lpad((i % 10000)::text, 4, '0'),
      now() - ((400 - i) || ' hours')::interval,
      CASE WHEN v_status = 'COLLECTED' THEN now() - ((399 - i) || ' hours')::interval END,
      CASE WHEN v_status = 'NO_SHOW' THEN now() - ((399 - i) || ' hours')::interval END,
      CASE WHEN v_status = 'EXPIRED' THEN now() - ((399 - i) || ' hours')::interval END,
      CASE WHEN v_status = 'CANCELLED' THEN now() - ((399 - i) || ' hours')::interval END
    ) ON CONFLICT (reservation_id) DO NOTHING;

    IF v_status = 'COLLECTED' THEN
      INSERT INTO rescue_event (event_id, org_id, reservation_id, collected_at, meals_estimate, co2e_estimate_grams)
      VALUES (md5('seed-rescue-' || i)::uuid, v_orgs[1 + (i % array_length(v_orgs, 1))], v_reservation_id,
              now() - ((399 - i) || ' hours')::interval, 3 + (i % 10), 1200 + (i % 5) * 400)
      ON CONFLICT DO NOTHING;
    END IF;
  END LOOP;

  -- Issue reports
  FOR i IN 1..150 LOOP
    INSERT INTO issue_report (
      issue_id, org_id,
      type, description, status,
      seller_response,
      created_at, resolved_at
    ) VALUES (
      md5('seed-issue-' || i)::uuid,
      v_orgs[1 + (i % array_length(v_orgs, 1))],
      CASE (i % 3) WHEN 0 THEN 'QUALITY' WHEN 1 THEN 'UNAVAILABLE' ELSE 'OTHER' END,
      CASE (i % 5)
        WHEN 0 THEN 'Items were past their use-by date.'
        WHEN 1 THEN 'Bundle was not available at the listed pickup time.'
        WHEN 2 THEN 'Quantity was less than advertised.'
        WHEN 3 THEN 'Allergen information was incorrect.'
        ELSE 'Other issue with the order.'
      END,
      CASE WHEN i <= 50 THEN 'OPEN' WHEN i <= 100 THEN 'RESPONDED' ELSE 'RESOLVED' END,
      CASE WHEN i > 50 THEN 'We apologise for the inconvenience and are looking into this.' END,
      now() - ((150 - i) || ' days')::interval,
      CASE WHEN i > 100 THEN now() - ((147 - i) || ' days')::interval END
    ) ON CONFLICT DO NOTHING;
  END LOOP;

  -- The two Patna sellers have their own postings in section 4, which add up to 21
  -- available. Close their short-lived ones so the map's total for Patna stays there.
  UPDATE bundle_posting
  SET status = 'CLOSED'
  WHERE posting_id = ANY(v_posting_ids)
    AND status = 'ACTIVE'
    AND pickup_end_at > now()
    AND seller_id IN ('80000000-0000-0000-0000-000000000001', '80000000-0000-0000-0000-000000000002');

  -- Sync quantity_reserved with what we just inserted
  UPDATE bundle_posting bp
  SET quantity_reserved = (
    SELECT COUNT(*) FROM reservation r
    WHERE r.posting_id = bp.posting_id AND r.status = 'RESERVED'
  )
  WHERE bp.posting_id = ANY(v_posting_ids);
END $$;

-- Put triggers back
ALTER TABLE reservation ENABLE TRIGGER reservation_capacity_on_insert;
ALTER TABLE reservation ENABLE TRIGGER reservation_capacity_on_update;
ALTER TABLE rescue_event ENABLE TRIGGER rescue_event_requires_collected;
