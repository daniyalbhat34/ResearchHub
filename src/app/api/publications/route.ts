import { auth } from "../../../server/auth";
import { getUserByEmail } from "../../../server/queries/users";
import {
  createPublication,
  deletePublication,
  getPublications,
  updatePublication,
  type PublicationInput,
} from "../../../server/queries/publications";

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
    throw new ApiError(403, "Only admins can manage publications.");
  }

  const appUrl = process.env.APP_URL;

  if (!appUrl) {
    throw new Error("APP_URL is missing.");
  }

  if (request.headers.get("origin") !== new URL(appUrl).origin) {
    throw new ApiError(403, "Invalid request origin.");
  }
}

async function readBody(request: Request): Promise<Record<string, unknown>> {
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

function validatePublication(body: Record<string, unknown>): PublicationInput {
  if (!isValidId(body.Publication_No) || !isValidId(body.Project_Id)) {
    throw new ApiError(400, "Enter valid publication and project numbers.");
  }

  if (
    typeof body.Year !== "number" ||
    !Number.isInteger(body.Year) ||
    body.Year < 1 ||
    body.Year > 9999
  ) {
    throw new ApiError(400, "Enter a year between 1 and 9999.");
  }

  const Title = typeof body.Title === "string" ? body.Title.trim() : "";

  const Url = typeof body.Url === "string" ? body.Url.trim() : "";

  if (!Title || Title.length > 255) {
    throw new ApiError(400, "Enter a title of at most 255 characters.");
  }

  if (!Url || Url.length > 255) {
    throw new ApiError(400, "Enter a URL of at most 255 characters.");
  }

  try {
    const parsed = new URL(Url);

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new Error("Unsupported URL.");
    }
  } catch {
    throw new ApiError(400, "Enter a valid HTTP or HTTPS URL.");
  }

  if (
    !Array.isArray(body.Author_Ids) ||
    body.Author_Ids.length === 0 ||
    body.Author_Ids.length > 100 ||
    !body.Author_Ids.every(isValidId)
  ) {
    throw new ApiError(400, "Select between 1 and 100 valid authors.");
  }

  const Author_Ids = [...new Set(body.Author_Ids as number[])];

  return {
    Publication_No: body.Publication_No,
    Year: body.Year,
    Title,
    Url,
    Project_Id: body.Project_Id,
    Author_Ids,
  };
}

function handleError(error: unknown) {
  if (error instanceof ApiError) {
    return Response.json({ error: error.message }, { status: error.status });
  }

  console.error("Publication request failed:", error);

  const code =
    typeof error === "object" && error !== null && "code" in error
      ? error.code
      : undefined;

  if (code === "23505") {
    return Response.json(
      { error: "Publication number or URL already exists." },
      { status: 409 },
    );
  }

  if (code === "23503") {
    return Response.json(
      {
        error:
          "A selected project or researcher does not exist, or related records prevent deletion.",
      },
      { status: 409 },
    );
  }

  return Response.json(
    { error: "Could not complete the publication request." },
    { status: 500 },
  );
}

export async function GET() {
  try {
    const user = await getCurrentUser();

    const publications = await getPublications(
      user.user_id,
      user.platform_role === "admin",
    );

    return Response.json(publications, {
      headers: {
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin(request);

    const body = await readBody(request);
    const publication = validatePublication(body);
    const created = await createPublication(publication);

    return Response.json(created, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(request: Request) {
  try {
    await requireAdmin(request);

    const body = await readBody(request);
    const publication = validatePublication(body);
    const updated = await updatePublication(publication);

    if (!updated) {
      throw new ApiError(404, "Publication not found.");
    }

    return Response.json(updated);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    await requireAdmin(request);

    const body = await readBody(request);

    if (!isValidId(body.Publication_No)) {
      throw new ApiError(400, "Enter a valid publication number.");
    }

    const deleted = await deletePublication({
      Publication_No: body.Publication_No,
    });

    if (!deleted) {
      throw new ApiError(404, "Publication not found.");
    }

    return Response.json(deleted);
  } catch (error) {
    return handleError(error);
  }
}
