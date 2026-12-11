-- Hero motion media uses the same staff-only write model as job-media.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('hero-media', 'hero-media', true, 26214400, array['image/gif', 'video/mp4', 'video/webm'])
on conflict (id) do update set
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Hero media is publicly readable"
on storage.objects for select
to public
using (bucket_id = 'hero-media');

create policy "Staff manage hero media"
on storage.objects for all
to authenticated
using (bucket_id = 'hero-media' and public.is_staff())
with check (bucket_id = 'hero-media' and public.is_staff());
