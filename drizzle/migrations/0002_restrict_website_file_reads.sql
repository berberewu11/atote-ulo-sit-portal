DROP POLICY IF EXISTS "Public website files" ON storage.objects;
CREATE POLICY "Public reads of published website files" ON storage.objects FOR SELECT TO anon, authenticated
USING (bucket_id = 'website-files' AND (
  EXISTS (SELECT 1 FROM public.documents d WHERE d.published AND d.file_path = storage.objects.name)
  OR EXISTS (SELECT 1 FROM public.news_articles n WHERE n.published AND n.image = 'storage:' || storage.objects.name)
));
CREATE POLICY "Admins read website files" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'website-files' AND public.has_role(auth.uid(), 'admin'::public.app_role));