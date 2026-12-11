"use client";

import { useQuery } from "@tanstack/react-query";
import { getSessionUser } from "../services/session.service";

export const sessionUserQueryKey = ["auth", "session"] as const;

export function useSessionUser() {
  return useQuery({
    queryKey: sessionUserQueryKey,
    queryFn: getSessionUser,
    staleTime: 30_000,
    retry: false,
  });
}
