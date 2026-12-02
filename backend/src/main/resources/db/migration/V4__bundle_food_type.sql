-- Vegetarian status, declared by the seller. NULL means not stated.
ALTER TABLE bundle_posting
  ADD COLUMN food_type VARCHAR(10)
  CONSTRAINT chk_food_type CHECK (food_type IN ('VEG', 'EGG', 'NON_VEG'));
