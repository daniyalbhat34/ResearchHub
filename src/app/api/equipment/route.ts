import { auth } from "../../../server/auth";
import { pool } from "../../../server/db";
import { getUserByEmail } from "../../../server/queries/users";

import {
  createEquipment,
  deleteEquipment,
  getEquipment,
  updateEquipment,
} from "../../../server/queries/equipment";

type EquipmentInput = {
  Equipment_Id: number;
  Name: string;
  Status: string;
  Type: string;
  Lab_No: number;
};

class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

function isValidId(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 2147483647
  );
}

async function getCurrentUser() {
  const session = await auth();

  if (!session?.user?.email) {
    throw new ApiError(401, "Please sign in.");
  }

  const user = await getUserByEmail(session.user.email);

  if (!user || !user.is_active) {
    throw new ApiError(403, "Access denied.");
  }

  return user;
}

async function requireAdmin(request: Request) {
  const user = await getCurrentUser();

  if (user.platform_role !== "admin") {
    throw new ApiError(
      403,
      "Only admins can manage equipment.",
    );
  }

  const appUrl = process.env.APP_URL;

  if (!appUrl) {
    throw new Error("APP_URL is missing.");
  }

  if (request.headers.get("origin") !== new URL(appUrl).origin) {
    throw new ApiError(403, "Invalid request origin.");
  }
}

async function readBody(
  request: Request,
): Promise<Record<string, unknown>> {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    throw new ApiError(400, "Invalid JSON.");
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ApiError(400, "Expected a JSON object.");
  }

  return body as Record<string, unknown>;
}

function validateEquipment(
  body: Record<string, unknown>,
): EquipmentInput {
  if (
    !isValidId(body.Equipment_Id) ||
    !isValidId(body.Lab_No)
  ) {
    throw new ApiError(
      400,
      "Enter valid equipment and lab numbers.",
    );
  }

  const Name =
    typeof body.Name === "string" ? body.Name.trim() : "";

  const Status =
    typeof body.Status === "string" ? body.Status.trim() : "";

  const Type =
    typeof body.Type === "string" ? body.Type.trim() : "";

  if (!Name || Name.length > 255) {
    throw new ApiError(
      400,
      "Enter a name of at most 255 characters.",
    );
  }

  if (!Type || Type.length > 50) {
    throw new ApiError(
      400,
      "Enter a type of at most 50 characters.",
    );
  }

  if (
    !["Available", "Maintenance", "Out of service"].includes(Status)
  ) {
    throw new ApiError(400, "Select a valid equipment status.");
  }

  return {
    Equipment_Id: body.Equipment_Id,
    Name,
    Status,
    Type,
    Lab_No: body.Lab_No,
  };
}

// Include the joined fields expected by the equipment card.
async function addLabDetails(equipment: EquipmentInput) {
  const result = await pool.query(
    `SELECT
       Name AS "Lab_Name",
       Location AS "Lab_Location"
     FROM LAB
     WHERE Lab_No = $1`,
    [equipment.Lab_No],
  );

  return {
    ...equipment,
    Lab_Name: result.rows[0]?.Lab_Name ?? "",
    Lab_Location: result.rows[0]?.Lab_Location ?? "",
  };
}

function handleError(error: unknown) {
  if (error instanceof ApiError) {
    return Response.json(
      { error: error.message },
      { status: error.status },
    );
  }

  console.error("Equipment request failed:", error);

  const code =
    typeof error === "object" &&
    error !== null &&
    "code" in error
      ? error.code
      : undefined;

  if (code === "23505") {
    return Response.json(
      { error: "Equipment with this number already exists." },
      { status: 409 },
    );
  }

  if (code === "23503") {
    return Response.json(
      {
        error:
          "The selected lab does not exist, or related records prevent this change.",
      },
      { status: 409 },
    );
  }

  return Response.json(
    { error: "Could not complete the equipment request." },
    { status: 500 },
  );
}

// GET /api/equipment
export async function GET() {
  try {
    const user = await getCurrentUser();
    const equipment = await getEquipment();

    if (user.platform_role === "admin") {
      return Response.json(equipment, {
        headers: {
          "Cache-Control": "private, no-store",
        },
      });
    }

    const memberships = await pool.query(
      "SELECT Lab_No FROM LAB_MEMBERSHIP WHERE User_Id = $1",
      [user.user_id],
    );

    const allowedLabs = new Set(
      memberships.rows.map((row) => row.lab_no),
    );

    const accessibleEquipment = equipment.filter((item) =>
      allowedLabs.has(item.Lab_No),
    );

    return Response.json(accessibleEquipment, {
      headers: {
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return handleError(error);
  }
}

// POST /api/equipment
export async function POST(request: Request) {
  try {
    await requireAdmin(request);

    const body = await readBody(request);
    const equipment = validateEquipment(body);

    const created = await createEquipment(equipment);
    const response = await addLabDetails(created);

    return Response.json(response, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}

// PUT /api/equipment
export async function PUT(request: Request) {
  try {
    await requireAdmin(request);

    const body = await readBody(request);
    const equipment = validateEquipment(body);

    const updated = await updateEquipment(equipment);

    if (!updated) {
      throw new ApiError(404, "Equipment not found.");
    }

    const response = await addLabDetails(updated);

    return Response.json(response, { status: 200 });
  } catch (error) {
    return handleError(error);
  }
}

// DELETE /api/equipment
export async function DELETE(request: Request) {
  try {
    await requireAdmin(request);

    const body = await readBody(request);

    if (!isValidId(body.Equipment_Id)) {
      throw new ApiError(400, "Enter a valid equipment number.");
    }

    const deleted = await deleteEquipment({
      Equipment_Id: body.Equipment_Id,
    });

    if (!deleted) {
      throw new ApiError(404, "Equipment not found.");
    }

    return Response.json(deleted, { status: 200 });
  } catch (error) {
    return handleError(error);
  }
}