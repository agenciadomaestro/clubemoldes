import type { SupabaseClient, User } from '@supabase/supabase-js';
import { redirect } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';

type Table<Row, Insert, Update = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type AdminDatabase = {
  public: {
    Tables: {
      profiles: Table<
        { id: string; full_name: string | null; email: string | null; role: string; created_at: string },
        { id: string; full_name?: string | null; email?: string | null; role?: string },
        { full_name?: string | null; email?: string | null; role?: string }
      >;
      pattern_categories: Table<
        { id: string; name: string; created_at: string },
        { name: string },
        { name?: string }
      >;
      patterns: Table<
        { id: string; title: string; category_id: string; cover_url: string | null; pdf_url: string | null; created_on: string; created_at: string; updated_at: string },
        { title: string; category_id: string; cover_url?: string | null; pdf_url?: string | null; created_on: string },
        { title?: string; category_id?: string; cover_url?: string | null; pdf_url?: string | null; created_on?: string }
      >;
      courses: Table<
        { id: string; title: string; description: string | null; cover_url: string | null; link_url: string | null; created_at: string; updated_at: string },
        { title: string; description?: string | null; cover_url?: string | null; link_url?: string | null },
        { title?: string; description?: string | null; cover_url?: string | null; link_url?: string | null }
      >;
      community_posts: Table<
        { id: string; author_id: string | null; author_name: string; caption: string; image_url: string | null; created_at: string },
        { author_id?: string | null; author_name: string; caption: string; image_url?: string | null },
        { author_id?: string | null; author_name?: string; caption?: string; image_url?: string | null }
      >;
      community_comments: Table<
        { id: string; post_id: string; author_id: string; author_name: string; body: string; created_at: string },
        { post_id: string; author_id: string; author_name: string; body: string },
        { body?: string }
      >;
      community_likes: Table<
        { id: string; post_id: string; user_id: string; created_at: string },
        { post_id: string; user_id: string },
        never
      >;
      mold_requests: Table<
        {
          id: string;
          user_id: string;
          user_name: string;
          user_email: string;
          photo_url: string;
          notes: string;
          status: 'pending' | 'in_production' | 'completed';
          created_at: string;
          next_available_at: string;
        },
        {
          user_id: string;
          user_name: string;
          user_email: string;
          photo_url: string;
          notes?: string;
          status?: 'pending' | 'in_production' | 'completed';
          created_at?: string;
          next_available_at?: string;
        },
        {
          user_name?: string;
          user_email?: string;
          photo_url?: string;
          notes?: string;
          status?: 'pending' | 'in_production' | 'completed';
          next_available_at?: string;
        }
      >;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export const adminSupabase = supabase as unknown as SupabaseClient<AdminDatabase>;

export function hasAdminClaim(user: User | null) {
  if (!user) return false;
  return (
    user.email === 'rafaacessosplataforma01@gmail.com' ||
    user.app_metadata['role'] === 'admin'
  );
}

export async function isAdminUser(user: User) {
  if (hasAdminClaim(user)) return true;

  const { data, error } = await adminSupabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  if (error) throw error;
  return data?.role === 'admin';
}

export async function requireAdmin() {
  if (typeof window === 'undefined') return;

  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  if (!data.user || !(await isAdminUser(data.user))) {
    throw redirect({ to: '/' });
  }
}

export function getDriveDownloadUrl(value: string) {
  try {
    const url = new URL(value);
    if (!/(^|\.)drive\.google\.com$/i.test(url.hostname)) return value;

    const filePath = url.pathname.match(/\/file\/d\/([^/]+)/);
    const fileId = filePath?.[1] ?? url.searchParams.get('id');
    if (!fileId) return value;

    return `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}`;
  } catch {
    return value;
  }
}
