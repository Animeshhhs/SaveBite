-- Categories, pickup windows and badges that every site needs, live or demo.
-- Runs again whenever this file changes.

INSERT INTO category (category_id, name) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Bakery'),
  ('22222222-2222-2222-2222-222222222222', 'Hot Meals'),
  ('33333333-3333-3333-3333-333333333333', 'Produce'),
  ('44444444-4444-4444-4444-444444444444', 'Dairy'),
  ('55555555-5555-5555-5555-555555555555', 'Snacks'),
  ('66666666-6666-6666-6666-666666666666', 'Drinks')
ON CONFLICT (category_id) DO UPDATE SET name = EXCLUDED.name;

INSERT INTO pickup_window (window_id, label, start_time, end_time) VALUES
  ('aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaa1', '07:00-09:00', '07:00', '09:00'),
  ('aaaaaaa2-aaaa-aaaa-aaaa-aaaaaaaaaaa2', '12:00-14:00', '12:00', '14:00'),
  ('aaaaaaa3-aaaa-aaaa-aaaa-aaaaaaaaaaa3', '17:00-18:00', '17:00', '18:00'),
  ('aaaaaaa4-aaaa-aaaa-aaaa-aaaaaaaaaaa4', '18:00-19:30', '18:00', '19:30'),
  ('aaaaaaa5-aaaa-aaaa-aaaa-aaaaaaaaaaa5', '09:00-11:00', '09:00', '11:00'),
  ('aaaaaaa6-aaaa-aaaa-aaaa-aaaaaaaaaaa6', '14:00-16:00', '14:00', '16:00'),
  ('aaaaaaa7-aaaa-aaaa-aaaa-aaaaaaaaaaa7', '16:00-17:00', '16:00', '17:00'),
  ('aaaaaaa8-aaaa-aaaa-aaaa-aaaaaaaaaaa8', '19:30-21:00', '19:30', '21:00'),
  ('aaaaaaa9-aaaa-aaaa-aaaa-aaaaaaaaaaa9', '08:00-10:00', '08:00', '10:00'),
  ('aaaaaa10-aaaa-aaaa-aaaa-aaaaaaaaaaa0', '11:00-12:30', '11:00', '12:30')
ON CONFLICT (label) DO NOTHING;

INSERT INTO badge (badge_id, code, name, description) VALUES
  ('b1111111-1111-1111-1111-111111111111', 'FIRST_RESCUE', 'First Rescue', 'Completed your first collection.'),
  ('b2222222-2222-2222-2222-222222222222', 'STREAK_4', '4 Week Streak', 'Collected at least once per week for 4 weeks.'),
  ('b3333333-3333-3333-3333-333333333333', 'CO2_SAVER', 'CO2 Saver', 'Hit a milestone of CO2e saved.'),
  ('b4444444-4444-4444-4444-444444444444', 'VARIETY_SELLERS', 'Explorer', 'Rescued from 3 or more different sellers.'),
  ('b5555555-5555-5555-5555-555555555555', 'VARIETY_CATEGORIES', 'Diverse Rescuer', 'Rescued from 3 or more different food categories.')
ON CONFLICT (code) DO NOTHING;
