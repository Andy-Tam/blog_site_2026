// src/hooks/useCurrentUser.ts
import { useQuery } from "@tanstack/react-query";
import { setCredentials } from "../store/authSlice";
import { useDispatch } from "react-redux";
import { getMe } from "../service/authService";

export interface CurrentUser {
  id: number;
  username: string;
  displayName?: string;
}

export function useCurrentUser() {
  const { data } = useQuery<CurrentUser | null>({
    queryKey: ["currentUser"],
    queryFn: getMe,
    retry: false,
  });

  return data;
}
