import { pool } from "../../../server/db";
import {
  createLab,
  deleteLab,
  getLabs,
  updateLab,
} from "../../../server/queries/labs";

export async function GET() {
  try {
    const labs = await getLabs();
    return Response.json(labs);
  } catch (error) {
    console.error("Error: couldn't fetch labs:", error);
    return Response.json({ error: "couldn't fetch labs" }, { status: 500 });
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

  // Setup the "lab" variable to pass to our actual SQL queries
  const lab = {
    Lab_No: body.Lab_No,
    Name: body.Name.trim(),
    Department: body.Department.trim(),
    Location: body.Location.trim(),
  };

  try {
    const labToAdd = await createLab(lab);
    return Response.json(labToAdd, { status: 201 });
  } catch (error) {
    console.error("Failed to create lab:", error);

    return Response.json({ error: "Could not create lab" }, { status: 500 });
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

  // Setup the "lab" variable to pass to our actual SQL queries
  const lab = {
    Lab_No: body.Lab_No,
    Name: body.Name.trim(),
    Department: body.Department.trim(),
    Location: body.Location.trim(),
  };

  try {
    const labToAdd = await updateLab(lab);
    return Response.json(labToAdd, { status: 200 });
  } catch (error) {
    console.error("Failed to update lab:", error);

    return Response.json({ error: "Could not update lab" }, { status: 500 });
  }
}

// Delete row
export async function DELETE(request: Request) {
  let body;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }

  if (
    !body ||
    !Number.isInteger(body.Lab_No) ||
    body.Lab_No < 1 ||
    body.Lab_No > 2147483647
  ) {
    return Response.json(
      { error: "Enter a valid lab number." },
      { status: 400 },
    );
  }

  try {
    const deletedLab = await deleteLab({
      Lab_No: body.Lab_No,
    });

    if (!deletedLab) {
      return Response.json({ error: "Lab not found." }, { status: 404 });
    }

    return Response.json(deletedLab, { status: 200 });
  } catch (error) {
    console.error("Failed to delete lab:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23503"
    ) {
      return Response.json(
        {
          error:
            "Remove or reassign this lab's projects, experiments, and equipment before deleting it.",
        },
        { status: 409 },
      );
    }

    return Response.json({ error: "Could not delete lab." }, { status: 500 });
  }
}
