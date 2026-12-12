import {
  createResearcher,
  deleteResearcher,
  getResearchers,
  updateResearcher,
  type ResearcherInput,
} from "../../../server/queries/researchers";

function isValidId(id: unknown): id is number {
  return (
    typeof id === "number" &&
    Number.isInteger(id) &&
    id >= 1 &&
    id <= 2147483647
  );
}

async function parseResearcher(
  request: Request,
): Promise<ResearcherInput | null> {
  const body = await request.json().catch(() => null);

  if (
    !body ||
    !isValidId(body.Id) ||
    typeof body.Name !== "string" ||
    typeof body.Email !== "string" ||
    typeof body.Address !== "string" ||
    typeof body.Position !== "string" ||
    !Array.isArray(body.Lab_Nos) ||
    !body.Lab_Nos.every(isValidId)
  ) {
    return null;
  }

  if (!body.Name.trim() || !body.Email.trim() || !body.Position.trim()) {
    return null;
  }

  return {
    Id: body.Id,
    Name: body.Name.trim(),
    Email: body.Email.trim(),
    Address: body.Address.trim(),
    Position: body.Position.trim(),
    Lab_Nos: [...new Set<number>(body.Lab_Nos)],
  };
}

export async function GET() {
  try {
    const researchers = await getResearchers();

    return Response.json(researchers);
  } catch (error) {
    console.error("Failed to fetch researchers:", error);

    return Response.json(
      { error: "Could not fetch researchers." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const researcher = await parseResearcher(request);

  if (!researcher) {
    return Response.json(
      { error: "Invalid researcher information." },
      { status: 400 },
    );
  }

  try {
    const result = await createResearcher(researcher);

    return Response.json(result, { status: 201 });
  } catch (error) {
    console.error("Failed to create researcher:", error);

    if (typeof error === "object" && error !== null && "code" in error) {
      if (error.code === "23505") {
        return Response.json(
          { error: "Email or ID already exists." },
          { status: 409 },
        );
      }

      if (error.code === "23503") {
        return Response.json(
          { error: "Selected lab does not exist." },
          { status: 400 },
        );
      }
    }

    return Response.json(
      { error: "Could not create researcher." },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  const researcher = await parseResearcher(request);

  if (!researcher) {
    return Response.json(
      { error: "Invalid researcher information." },
      { status: 400 },
    );
  }

  try {
    const result = await updateResearcher(researcher);

    if (!result) {
      return Response.json({ error: "Researcher not found." }, { status: 404 });
    }

    return Response.json(result);
  } catch (error) {
    console.error("Failed to update researcher:", error);

    if (typeof error === "object" && error !== null && "code" in error) {
      if (error.code === "23505") {
        return Response.json(
          { error: "Email already exists." },
          { status: 409 },
        );
      }

      if (error.code === "23503") {
        return Response.json(
          { error: "Selected lab does not exist." },
          { status: 400 },
        );
      }
    }

    return Response.json(
      { error: "Could not update researcher." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  const body = await request.json().catch(() => null);

  if (!body || !isValidId(body.Id)) {
    return Response.json(
      { error: "Enter a valid researcher ID." },
      { status: 400 },
    );
  }

  try {
    const result = await deleteResearcher({ Id: body.Id });

    if (!result) {
      return Response.json({ error: "Researcher not found." }, { status: 404 });
    }

    return Response.json(result);
  } catch (error) {
    console.error("Failed to delete researcher:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23503"
    ) {
      return Response.json(
        { error: "Researcher is referenced by other records." },
        { status: 409 },
      );
    }

    return Response.json(
      { error: "Could not delete researcher." },
      { status: 500 },
    );
  }
}
