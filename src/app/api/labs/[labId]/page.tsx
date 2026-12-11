import { auth } from "../../../../server/auth";
import { pool } from "../../../../server/db";
import { getUserByEmail } from "../../../../server/queries/users";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ labId: string }> },
) {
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

    const { labId } = await params;
    const labNo = Number(labId);

    if (
      !/^\d+$/.test(labId) ||
      !Number.isInteger(labNo) ||
      labNo < 1 ||
      labNo > 2147483647
    ) {
      return Response.json(
        { error: "Invalid lab number." },
        { status: 400 },
      );
    }

    const result = await pool.query(
      `SELECT
         L.Lab_No AS "Lab_No",
         L.Name AS "Name",
         L.Department AS "Department",
         L.Location AS "Location"
       FROM LAB L
       WHERE L.Lab_No = $1
         AND (
           $3::boolean
           OR EXISTS (
             SELECT 1
             FROM LAB_MEMBERSHIP M
             WHERE M.Lab_No = L.Lab_No
               AND M.User_Id = $2
           )
         )`,
      [
        labNo,
        user.user_id,
        user.platform_role === "admin",
      ],
    );

    if (result.rows.length === 0) {
      return Response.json(
        { error: "Lab not found or access denied." },
        { status: 404 },
      );
    }

    return Response.json(result.rows[0], {
      headers: {
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("Could not load lab:", error);

    return Response.json(
      { error: "Could not load lab." },
      { status: 500 },
    );
  }
}