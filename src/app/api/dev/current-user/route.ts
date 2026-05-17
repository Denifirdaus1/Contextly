import { NextResponse } from "next/server";

import { AuthRequiredError, getCurrentAppUser, getCurrentAuthUser } from "@/server/auth/current-app-user";

export async function GET() {
  try {
    const [authUser, user] = await Promise.all([getCurrentAuthUser(), getCurrentAppUser()]);

    return NextResponse.json({
      authUser: authUser
        ? {
            email: authUser.email,
            id: authUser.id,
          }
        : null,
      user,
    });
  } catch (error) {
    if (error instanceof AuthRequiredError) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    throw error;
  }
}
