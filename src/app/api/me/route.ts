import { auth } from "../../../server/auth";
import { getUserByEmail } from "../../../server/queries/users";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return Response.json(
        { error: "Please sign in." },
        { status: 401 },
      );
    }

    const user = await getUserByEmail(session.user.email);

    if (!user || !user.is_active) {
      return Response.json(
        { error: "Access denied." },
        { status: 403 },
      );
    }

    return Response.json(
      { platformRole: user.platform_role },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    console.error("Could not load current user:", error);

    return Response.json(
      { error: "Could not load current user." },
      { status: 500 },
    );
  }
}