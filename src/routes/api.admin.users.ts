import { createFileRoute } from '@tanstack/react-router';
import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';
import type { AdminDatabase } from '@/integrations/supabase/admin-database';

const ADMIN_EMAIL = 'rafaacessosplataforma01@gmail.com';
const createUserSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(72),
});

export const Route = createFileRoute('/api/admin/users')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authorization = request.headers.get('authorization');
        const token = authorization?.match(/^Bearer\s+(\S+)$/i)?.[1];
        if (!token) return Response.json({ error: 'Autenticação necessária.' }, { status: 401 });

        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: 'Corpo da requisição inválido.' }, { status: 400 });
        }
        const parsed = createUserSchema.safeParse(body);
        if (!parsed.success) {
          return Response.json({ error: 'Informe nome, e-mail válido e senha com pelo menos 8 caracteres.' }, { status: 400 });
        }

        try {
          const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
          const { data: authResponse, error: authError } = await supabaseAdmin.auth.getUser(token);
          const requestingUser = authResponse.user;
          if (authError || !requestingUser) {
            return Response.json({ error: 'Sessão inválida ou expirada.' }, { status: 401 });
          }

          const serverDb = supabaseAdmin as unknown as SupabaseClient<AdminDatabase>;
          const appRole = requestingUser.app_metadata['role'];
          let authorized = requestingUser.email === ADMIN_EMAIL || appRole === 'admin';

          if (!authorized) {
            const { data: profile, error: profileError } = await serverDb
              .from('profiles')
              .select('role')
              .eq('id', requestingUser.id)
              .maybeSingle();
            if (profileError) {
              console.error('[Admin users API] Failed to verify administrator profile:', profileError);
              return Response.json({ error: 'Não foi possível verificar a permissão de administrador.' }, { status: 500 });
            }
            authorized = profile?.role === 'admin';
          }

          if (!authorized) return Response.json({ error: 'Acesso restrito a administradores.' }, { status: 403 });

          const email = parsed.data.email.toLowerCase();
          const fullName = parsed.data.name;
          const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
            email,
            password: parsed.data.password,
            email_confirm: true,
            user_metadata: { full_name: fullName },
          });
          if (createError) {
            return Response.json({ error: createError.message }, { status: 400 });
          }

          const { error: profileError } = await serverDb.from('profiles').upsert(
            {
              id: created.user.id,
              full_name: fullName,
              email,
              role: email === ADMIN_EMAIL ? 'admin' : 'member',
            },
            { onConflict: 'id' },
          );
          if (profileError) {
            const { error: rollbackError } = await supabaseAdmin.auth.admin.deleteUser(created.user.id);
            if (rollbackError) console.error('[Admin users API] User rollback failed:', rollbackError);
            console.error('[Admin users API] Failed to create user profile:', profileError);
            return Response.json({ error: 'O usuário foi criado, mas não foi possível salvar o perfil.' }, { status: 500 });
          }

          return Response.json({ id: created.user.id, email: created.user.email }, { status: 201 });
        } catch (error) {
          console.error('[Admin users API] Request failed:', error);
          return Response.json({ error: 'Falha interna ao cadastrar o usuário.' }, { status: 500 });
        }
      },
    },
  },
});
