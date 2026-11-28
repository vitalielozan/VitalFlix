CREATE TABLE IF NOT EXISTS favorites (
  user_id text NOT NULL,
  movie_id integer NOT NULL,
  movie_data jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, movie_id)
);

CREATE INDEX IF NOT EXISTS favorites_user_created_idx
  ON favorites (user_id, created_at DESC);
