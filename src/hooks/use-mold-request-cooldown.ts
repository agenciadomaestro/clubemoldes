import { useCallback, useEffect, useState } from "react";
import { adminSupabase } from "@/integrations/supabase/admin-database";

type CooldownState = {
  loading: boolean;
  nextAvailableAt: string | null;
  requestedAt: string | null;
  error: string | null;
};

const initialState: CooldownState = {
  loading: true,
  nextAvailableAt: null,
  requestedAt: null,
  error: null,
};

export function useMoldRequestCooldown(userId: string | null) {
  const [state, setState] = useState(initialState);
  const [now, setNow] = useState(() => Date.now());

  const reload = useCallback(async () => {
    if (!userId) {
      setState(initialState);
      return;
    }

    setState((current) => ({ ...current, loading: true, error: null }));
    try {
      const { data, error } = await adminSupabase
        .from("mold_requests")
        .select("created_at,next_available_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;

      if (
        data &&
        (!Number.isFinite(Date.parse(data.next_available_at)) ||
          !Number.isFinite(Date.parse(data.created_at)))
      ) {
        setState({
          loading: false,
          nextAvailableAt: null,
          requestedAt: null,
          error: "A data de liberação do pedido está inválida.",
        });
        return;
      }

      setState({
        loading: false,
        nextAvailableAt: data?.next_available_at ?? null,
        requestedAt: data?.created_at ?? null,
        error: null,
      });
      setNow(Date.now());
    } catch (error) {
      setState({
        loading: false,
        nextAvailableAt: null,
        requestedAt: null,
        error: error instanceof Error ? error.message : "Tente novamente mais tarde.",
      });
    }
  }, [userId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  useEffect(() => {
    if (!state.nextAvailableAt) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [state.nextAvailableAt]);

  const remaining = state.nextAvailableAt
    ? Math.max(0, Date.parse(state.nextAvailableAt) - now)
    : 0;
  const duration =
    state.nextAvailableAt && state.requestedAt
      ? Date.parse(state.nextAvailableAt) - Date.parse(state.requestedAt)
      : 0;
  const progress =
    duration > 0 ? Math.min(100, Math.max(0, ((duration - remaining) / duration) * 100)) : 100;

  return {
    ...state,
    remaining,
    progress,
    locked: !state.loading && !state.error && remaining > 0,
    reload,
  };
}
