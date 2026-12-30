import { createFileRoute } from "@tanstack/react-router";
import { AdminMoldRequestsPage } from "@/components/admin-pages";
import { requireAdmin } from "@/integrations/supabase/admin-database";

export const Route = createFileRoute("/admin/pedidos")({
  beforeLoad: requireAdmin,
  component: AdminMoldRequestsPage,
});
