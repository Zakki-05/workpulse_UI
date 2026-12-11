import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Membership, User } from "@/types/api";

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
  memberships: Membership[];
  activeOrganizationId: string | null;
  setTokens: (accessToken: string, refreshToken: string) => void;
  setUser: (user: User | null) => void;
  setMemberships: (memberships: Membership[]) => void;
  setActiveOrganizationId: (orgId: string | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      memberships: [],
      activeOrganizationId: null,
      setTokens: (accessToken, refreshToken) => set({ accessToken, refreshToken }),
      setUser: (user) => set({ user }),
      setMemberships: (memberships) =>
        set((state) => ({
          memberships,
          activeOrganizationId:
            state.activeOrganizationId &&
            memberships.some((m) => m.organization_id === state.activeOrganizationId)
              ? state.activeOrganizationId
              : memberships[0]?.organization_id ?? null,
        })),
      setActiveOrganizationId: (activeOrganizationId) => set({ activeOrganizationId }),
      logout: () =>
        set({
          accessToken: null,
          refreshToken: null,
          user: null,
          memberships: [],
          activeOrganizationId: null,
        }),
    }),
    {
      name: "workpulse-auth",
    }
  )
);
