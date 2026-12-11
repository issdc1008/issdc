import { useEffect, useState } from "react";
import type { AuthUser } from "./auth";
import { getSessionUser, subscribeSession } from "./sessionStore";

/**
 * Subscribes to the signed-in user mirrored from the server session.
 * The hook name is kept so existing dashboards do not need restructuring.
 */
export function useDemoSession(): AuthUser | null {
  const [user, setUser] = useState<AuthUser | null>(() => getSessionUser());

  useEffect(() => subscribeSession(() => setUser(getSessionUser())), []);

  return user;
}
