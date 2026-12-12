import {
  createResearcher,
  deleteResearcher,
  getResearchers,
  updateResearcher,
} from "../../../server/queries/researchers";

export async function GET() {
  try {
    const researchers = await getResearchers();
    return Response.json(researchers);
  } catch (error) {
    console.error("Error: couldn't fetch researchers:", error);
    return Response.json(
      { error: "couldn't fetch researchers" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid JSON" }, { status: 400 });
  }

  const researcher = {
    Id: body.Id,
    Name: body.Name.trim(),
    Email: body.Email.trim(),
    Address: body.Address.trim(),
    Position: body.Position.trim(),
  };

  try {
    const toAdd = await createResearcher(researcher);
    return Response.json(toAdd, { status: 201 });
  } catch (error) {
    console.error("Failed to create researcher:", error);
    if (typeof error === "object" && error !== null && "code" in error) {
      if (error.code === "23505")
        return Response.json(
          { error: "Email or ID already exists." },
          { status: 409 },
        );
    }
    return Response.json(
      { error: "Could not create researcher" },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid JSON" }, { status: 400 });
  }

  const researcher = {
    Id: body.Id,
    Name: body.Name.trim(),
    Email: body.Email.trim(),
    Address: body.Address.trim(),
    Position: body.Position.trim(),
  };

  try {
    const toUpdate = await updateResearcher(researcher);
    if (!toUpdate)
      return Response.json({ error: "Researcher not found." }, { status: 404 });
    return Response.json(toUpdate, { status: 200 });
  } catch (error) {
    console.error("Failed to update researcher:", error);
    if (typeof error === "object" && error !== null && "code" in error) {
      if (error.code === "23505")
        return Response.json(
          { error: "Email already exists." },
          { status: 409 },
        );
    }
    return Response.json(
      { error: "Could not update researcher" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }

  if (
    !body ||
    !Number.isInteger(body.Id) ||
    body.Id < 1 ||
    body.Id > 2147483647
  ) {
    return Response.json(
      { error: "Enter a valid researcher id." },
      { status: 400 },
    );
  }

  try {
    const deleted = await deleteResearcher({ Id: body.Id });
    if (!deleted)
      return Response.json({ error: "Researcher not found." }, { status: 404 });
    return Response.json(deleted, { status: 200 });
  } catch (error) {
    console.error("Failed to delete researcher:", error);
    return Response.json(
      { error: "Could not delete researcher." },
      { status: 500 },
    );
  }
}
