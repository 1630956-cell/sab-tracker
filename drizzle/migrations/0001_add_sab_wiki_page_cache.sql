CREATE TABLE public.sab_wiki_pages (
  title TEXT PRIMARY KEY,
  url TEXT NOT NULL,
  revision_id BIGINT NOT NULL,
  wiki_timestamp TIMESTAMPTZ NOT NULL,
  content TEXT NOT NULL,
  synced_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT ALL ON public.sab_wiki_pages TO service_role;
ALTER TABLE public.sab_wiki_pages ENABLE ROW LEVEL SECURITY;