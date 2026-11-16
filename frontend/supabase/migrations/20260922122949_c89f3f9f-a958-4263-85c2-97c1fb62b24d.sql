
CREATE POLICY "documentos_bucket_admin_select" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'documentos' AND public.is_qsms_admin());
CREATE POLICY "documentos_bucket_admin_insert" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'documentos' AND public.is_qsms_admin());
CREATE POLICY "documentos_bucket_admin_update" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'documentos' AND public.is_qsms_admin())
WITH CHECK (bucket_id = 'documentos' AND public.is_qsms_admin());
CREATE POLICY "documentos_bucket_admin_delete" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'documentos' AND public.is_qsms_admin());
