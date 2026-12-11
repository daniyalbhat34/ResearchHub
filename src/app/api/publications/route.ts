import {
  createPublication,
  deletePublication,
  getPublications,
  updatePublication,
} from "../../../server/queries/publications";

export async function GET() {
  try {
    const publications = await getPublications();
    return Response.json(publications);
  } catch (error) {
    console.error("Error: couldn't fetch publications:", error);
    return Response.json(
      { error: "couldn't fetch publications" },
      { status: 500 },
    );
  }
}

// Add item
export async function POST(request: Request) {
  let body;
  try {
    body = await request.json();
  } catch (error) {
    console.error("Error: invalid JSON", error);
    return Response.json({ error: "invalid JSON" }, { status: 400 });
  }

  // Setup the "publication" variable to pass to our actual SQL queries
  const publication = {
    Publication_No: body.Publication_No,
    Year: body.Year,
    Title: body.Title.trim(),
    Url: body.Url.trim(),
    Project_Id: body.Project_Id,
  };

  try {
    const publicationToAdd = await createPublication(publication);
    return Response.json(publicationToAdd, { status: 201 });
  } catch (error) {
    console.error("Failed to create publication:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error
    ) {
      if (error.code === "23503") {
        return Response.json(
          { error: "Project does not exist." },
          { status: 400 },
        );
      }
      if (error.code === "23505") {
        return Response.json(
          { error: "Publication number or URL already exists." },
          { status: 409 },
        );
      }
    }

    return Response.json(
      { error: "Could not create publication" },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  let body;
  try {
    body = await request.json();
  } catch (error) {
    console.error("Error: invalid JSON", error);
    return Response.json({ error: "invalid JSON" }, { status: 400 });
  }

  // Setup the "publication" variable to pass to our actual SQL queries
  const publication = {
    Publication_No: body.Publication_No,
    Year: body.Year,
    Title: body.Title.trim(),
    Url: body.Url.trim(),
    Project_Id: body.Project_Id,
  };

  try {
    const publicationToUpdate = await updatePublication(publication);

    if (!publicationToUpdate) {
      return Response.json(
        { error: "Publication not found." },
        { status: 404 },
      );
    }

    return Response.json(publicationToUpdate, { status: 200 });
  } catch (error) {
    console.error("Failed to update publication:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error
    ) {
      if (error.code === "23503") {
        return Response.json(
          { error: "Project does not exist." },
          { status: 400 },
        );
      }
      if (error.code === "23505") {
        return Response.json(
          { error: "URL already exists." },
          { status: 409 },
        );
      }
    }

    return Response.json(
      { error: "Could not update publication" },
      { status: 500 },
    );
  }
}

// Delete row (also removes this publication's AUTHORS entries, but keeps the researchers)
export async function DELETE(request: Request) {
  let body;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }

  if (
    !body ||
    !Number.isInteger(body.Publication_No) ||
    body.Publication_No < 1 ||
    body.Publication_No > 2147483647
  ) {
    return Response.json(
      { error: "Enter a valid publication number." },
      { status: 400 },
    );
  }

  try {
    const deletedPublication = await deletePublication({
      Publication_No: body.Publication_No,
    });

    if (!deletedPublication) {
      return Response.json(
        { error: "Publication not found." },
        { status: 404 },
      );
    }

    return Response.json(deletedPublication, { status: 200 });
  } catch (error) {
    console.error("Failed to delete publication:", error);

    // PUBLICATION is only referenced by AUTHORS, which we delete in the
    // same statement via CTE, so a 23503 shouldn't occur here. Kept as a
    // safety net in case other references are added later.
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23503"
    ) {
      return Response.json(
        {
          error:
            "Remove or reassign this publication's related records before deleting it.",
        },
        { status: 409 },
      );
    }

    return Response.json(
      { error: "Could not delete publication." },
      { status: 500 },
    );
  }
}