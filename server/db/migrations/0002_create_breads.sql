create table breads (
  id integer primary key autoincrement,
  name text not null,
  origin text not null,
  hydration integer not null
);

insert into breads (name, origin, hydration) values
  ('Simit', 'Türkiye', 58),
  ('Pide', 'Türkiye', 65),
  ('Bazlama', 'Türkiye', 62),
  ('Baguette', 'France', 68),
  ('Brioche', 'France', 55),
  ('Ciabatta', 'Italy', 80),
  ('Focaccia', 'Italy', 75),
  ('Pretzel', 'Germany', 58),
  ('Pumpernickel', 'Germany', 80),
  ('Bagel', 'Poland', 57),
  ('Naan', 'India', 65),
  ('Shokupan', 'Japan', 70),
  ('Bolillo', 'Mexico', 65),
  ('Soda bread', 'Ireland', 75),
  ('Mantou', 'China', 50);
