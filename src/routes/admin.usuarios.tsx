import { createFileRoute } from '@tanstack/react-router';
import { AdminUsersPage } from '@/components/admin-pages';
import { requireAdmin } from '@/integrations/supabase/admin-database';

export const Route = createFileRoute('/admin/usuarios')({
  beforeLoad: requireAdmin,
  component: AdminUsersPage,
});
