CREATE TABLE IF NOT EXISTS foods (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  calories NUMERIC(8,2) NOT NULL CHECK (calories >= 0),
  protein NUMERIC(8,2) NOT NULL DEFAULT 0 CHECK (protein >= 0),
  fat NUMERIC(8,2) NOT NULL DEFAULT 0 CHECK (fat >= 0),
  carbs NUMERIC(8,2) NOT NULL DEFAULT 0 CHECK (carbs >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS meal_entries (
  id SERIAL PRIMARY KEY,
  food_id INTEGER NOT NULL REFERENCES foods(id) ON DELETE RESTRICT,
  meal_type VARCHAR(20) NOT NULL CHECK (meal_type IN ('breakfast','lunch','dinner','snack')),
  quantity NUMERIC(8,2) NOT NULL CHECK (quantity > 0),
  eaten_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS meal_entries_eaten_at_idx ON meal_entries (eaten_at);

INSERT INTO foods (name, calories, protein, fat, carbs) VALUES
  ('Овсяная каша', 68, 2.4, 1.4, 12.0),
  ('Куриная грудка', 165, 31.0, 3.6, 0),
  ('Рис отварной', 130, 2.7, 0.3, 28.0),
  ('Яйцо куриное', 157, 12.6, 10.6, 1.1),
  ('Банан', 89, 1.1, 0.3, 22.8),
  ('Творог 5%', 121, 17.0, 5.0, 1.8),
  ('Яблоко', 52, 0.3, 0.2, 13.8),
  ('Гречка отварная', 110, 3.6, 1.1, 21.3)
ON CONFLICT (name) DO NOTHING;
