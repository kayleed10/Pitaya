alter table public.learning_paths
  add column if not exists title_en text,
  add column if not exists summary_en text;