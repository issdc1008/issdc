import { useEffect, useState } from "react";
import type { AuthUser } from "./auth";
import { getSessionUser, subscribeSession } from "./sessionStore";

/** Subscribes to the signed-in user mirrored from the server session. */
export function useSession(): AuthUser | null {
  const [user, setUser] = useState<AuthUser | null>(() => getSessionUser());

  useEffect(() => subscribeSession(() => setUser(getSessionUser())), []);

  return user;
}
