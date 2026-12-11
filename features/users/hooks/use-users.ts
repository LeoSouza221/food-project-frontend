"use client";

import { useQuery } from "@tanstack/react-query";
import { getUser, getUsers } from "../services/users.service";

export function useUsers() {
  return useQuery({
    queryKey: ["users"],
    queryFn: getUsers,
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });
}

export function useUser(id: string) {
  return useQuery({
    queryKey: ["users", id],
    queryFn: () => getUser(id),
    enabled: Boolean(id),
    staleTime: 60 * 1000,
  });
}
