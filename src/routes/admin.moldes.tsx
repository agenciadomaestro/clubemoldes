import { createFileRoute } from '@tanstack/react-router';
import { AdminPatternsPage } from '@/components/admin-pages';
import { requireAdmin } from '@/integrations/supabase/admin-database';

export const Route = createFileRoute('/admin/moldes')({
  beforeLoad: requireAdmin,
  component: AdminPatternsPage,
});
