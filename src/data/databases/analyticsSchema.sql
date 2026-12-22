-- Level 3 (final project): online store analytics.
-- users: registered people. events: funnel steps. purchases: purchases.

CREATE TABLE users (
  user_id     INTEGER PRIMARY KEY,
  signup_date TEXT NOT NULL,   -- YYYY-MM-DD
  channel     TEXT NOT NULL,   -- organic, paid_search, email, referral, social
  country     TEXT NOT NULL,
  device      TEXT NOT NULL    -- mobile, desktop, tablet
);

CREATE TABLE events (
  event_id   INTEGER PRIMARY KEY,
  user_id    INTEGER NOT NULL,
  event_name TEXT NOT NULL,    -- view_product, add_to_cart, begin_checkout, purchase
  event_date TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users (user_id)
);

CREATE TABLE purchases (
  purchase_id   INTEGER PRIMARY KEY,
  user_id       INTEGER NOT NULL,
  purchase_date TEXT NOT NULL,
  amount        REAL NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users (user_id)
);
