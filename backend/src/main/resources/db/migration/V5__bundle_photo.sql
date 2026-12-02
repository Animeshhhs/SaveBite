-- Optional food photo. Kept in its own table so listing bundles never loads image data.
CREATE TABLE bundle_photo (
  posting_id UUID PRIMARY KEY REFERENCES bundle_posting(posting_id) ON DELETE CASCADE,
  image BYTEA NOT NULL
);

-- Set while a bundle has a photo, and changed with it so browsers fetch the new one
ALTER TABLE bundle_posting ADD COLUMN photo_updated_at TIMESTAMPTZ;
