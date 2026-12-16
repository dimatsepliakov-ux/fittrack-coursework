CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(30) NOT NULL UNIQUE CHECK (char_length(username) >= 2),
  email VARCHAR(254) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS password_reset_codes (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  code_hash CHAR(64) NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  attempts SMALLINT NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 5)
);

ALTER TABLE foods ADD COLUMN IF NOT EXISTS is_favorite BOOLEAN NOT NULL DEFAULT FALSE;

INSERT INTO foods (name, calories, protein, fat, carbs) VALUES
  ('Авокадо', 160, 2, 14.7, 8.5),
  ('Помидор', 18, 0.9, 0.2, 3.9),
  ('Огурец', 15, 0.7, 0.1, 3.6),
  ('Листья салата', 15, 1.4, 0.2, 2.9),
  ('Лосось', 208, 20.4, 13.4, 0),
  ('Тунец консервированный', 116, 25.5, 0.8, 0),
  ('Картофель отварной', 87, 1.9, 0.1, 20.1),
  ('Брокколи', 34, 2.8, 0.4, 6.6),
  ('Морковь', 41, 0.9, 0.2, 9.6),
  ('Овсяные хлопья', 366, 12.3, 6.1, 59.5),
  ('Хлеб цельнозерновой', 247, 13, 4.2, 41),
  ('Молоко 2,5%', 52, 2.8, 2.5, 4.7),
  ('Йогурт натуральный', 60, 4.3, 3.3, 4.2),
  ('Сыр твёрдый', 356, 26, 27, 0),
  ('Миндаль', 579, 21.2, 49.9, 21.6),
  ('Апельсин', 47, 0.9, 0.1, 11.8),
  ('Клубника', 32, 0.7, 0.3, 7.7),
  ('Оливковое масло', 884, 0, 100, 0)
ON CONFLICT (name) DO NOTHING;

CREATE TABLE IF NOT EXISTS daily_goals (
  id SMALLINT PRIMARY KEY CHECK (id = 1),
  calories NUMERIC(8,2) NOT NULL CHECK (calories > 0),
  protein NUMERIC(8,2) NOT NULL CHECK (protein > 0),
  fat NUMERIC(8,2) NOT NULL CHECK (fat > 0),
  carbs NUMERIC(8,2) NOT NULL CHECK (carbs > 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
INSERT INTO daily_goals(id, calories, protein, fat, carbs)
VALUES (1, 2000, 120, 70, 250) ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS user_daily_goals (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  calories NUMERIC(8,2) NOT NULL CHECK (calories > 0),
  protein NUMERIC(8,2) NOT NULL CHECK (protein > 0),
  fat NUMERIC(8,2) NOT NULL CHECK (fat > 0),
  carbs NUMERIC(8,2) NOT NULL CHECK (carbs > 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS recipes (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS recipe_items (
  id SERIAL PRIMARY KEY,
  recipe_id INTEGER NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  food_id INTEGER NOT NULL REFERENCES foods(id) ON DELETE RESTRICT,
  quantity NUMERIC(8,2) NOT NULL CHECK (quantity > 0 AND quantity <= 100000)
);
CREATE INDEX IF NOT EXISTS recipe_items_recipe_idx ON recipe_items(recipe_id);


ALTER TABLE meal_entries ADD COLUMN IF NOT EXISTS is_demo BOOLEAN NOT NULL DEFAULT FALSE;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM meal_entries WHERE is_demo = TRUE) THEN
    INSERT INTO meal_entries(food_id, meal_type, quantity, eaten_at, is_demo)
    SELECT f.id, sample.meal_type, sample.quantity,
           ((CURRENT_DATE - day.day_ago) + sample.meal_time) AT TIME ZONE 'UTC', TRUE
      FROM generate_series(1, 30) AS day(day_ago)
      CROSS JOIN LATERAL (VALUES
        ('Овсяная каша', 'breakfast', 200 + ((day.day_ago * 17) % 100), TIME '08:00'),
        ('Куриная грудка', 'lunch', 120 + ((day.day_ago * 7) % 100), TIME '12:30'),
        ('Рис отварной', 'lunch', 150 + ((day.day_ago * 11) % 100), TIME '12:35'),
        ('Творог 5%', 'dinner', 120 + ((day.day_ago * 13) % 100), TIME '19:00')
      ) AS sample(food_name, meal_type, quantity, meal_time)
      JOIN foods f ON f.name = sample.food_name;
  END IF;
END $$;
