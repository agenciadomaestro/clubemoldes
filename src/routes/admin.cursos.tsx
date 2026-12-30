import { createFileRoute } from '@tanstack/react-router';
import { AdminCoursesPage } from '@/components/admin-pages';
import { requireAdmin } from '@/integrations/supabase/admin-database';

export const Route = createFileRoute('/admin/cursos')({
  beforeLoad: requireAdmin,
  component: AdminCoursesPage,
});
