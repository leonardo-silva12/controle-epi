import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { AppLayout } from "@/components/app-layout";
import { supabase } from "@/integrations/supabase/client";
import { carregarSessaoOffline } from "@/lib/offline-session";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const offline = typeof navigator !== "undefined" && !navigator.onLine;
    if (offline) {
      const sessaoOffline = carregarSessaoOffline();
      if (!sessaoOffline || !sessaoOffline.ativo || !["ALMOXARIFE", "TST"].includes(sessaoOffline.perfil)) {
        throw redirect({ to: "/" });
      }
      return { user: { id: sessaoOffline.userId, email: sessaoOffline.email }, offline: true };
    }

    const { data, error } = await supabase.auth.getUser();
    if (error) {
      const sessaoOffline = carregarSessaoOffline();
      if (sessaoOffline) {
        return { user: { id: sessaoOffline.userId, email: sessaoOffline.email }, offline: true };
      }
      throw redirect({ to: "/" });
    }
    if (!data.user) throw redirect({ to: "/" });
    return { user: data.user, offline: false };
  },
  component: () => (
    <AppLayout>
      <Outlet />
    </AppLayout>
  ),
});
