import { describe, expect, it } from "vitest";
import { useAuthStore } from "./authStore";

describe("authStore", () => {
  it("sets tokens, memberships, and clears on logout", () => {
    const store = useAuthStore.getState();
    store.setTokens("access-1", "refresh-1");
    store.setMemberships([
      {
        organization_id: "org-1",
        organization_name: "Acme",
        organization_slug: "acme",
        role_name: "HR_ADMIN",
        is_active: true,
      },
    ]);

    expect(useAuthStore.getState().accessToken).toBe("access-1");
    expect(useAuthStore.getState().activeOrganizationId).toBe("org-1");

    useAuthStore.getState().logout();
    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(useAuthStore.getState().activeOrganizationId).toBeNull();
  });
});
