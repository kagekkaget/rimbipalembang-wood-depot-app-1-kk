import { cookies, headers } from "next/headers";
import { verifyJwtToken } from "./security";

export interface CurrentUser {
  id: number;
  username: string;
  role: string;
  name: string;
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  try {
    const cookieStore = await cookies();
    let token = cookieStore.get("rimbi_token")?.value;

    if (!token) {
      const headerList = await headers();
      const authHeader = headerList.get("authorization");
      if (authHeader && authHeader.startsWith("Bearer ")) {
        token = authHeader.substring(7);
      }
    }

    if (!token) return null;

    const verification = await verifyJwtToken(token);
    if (!verification.valid || !verification.payload) {
      return null;
    }

    return {
      id: verification.payload.id,
      username: verification.payload.username,
      role: verification.payload.role,
      name: verification.payload.name,
    };
  } catch {
    return null;
  }
}
