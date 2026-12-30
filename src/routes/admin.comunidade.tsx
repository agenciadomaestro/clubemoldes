import { createFileRoute } from '@tanstack/react-router';
import { AdminCommunityPage } from '@/components/admin-pages';
import { requireAdmin } from '@/integrations/supabase/admin-database';

export const Route = createFileRoute('/admin/comunidade')({
  beforeLoad: requireAdmin,
  component: AdminCommunityPage,
});
