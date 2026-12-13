import "server-only";

import { getAdminSession } from "@/lib/auth/session";

export async function getApiAdmin() {
  return getAdminSession();
}