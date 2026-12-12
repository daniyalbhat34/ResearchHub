import {
  createExperiment,
  deleteExperiment,
  getExperiments,
  updateExperiment,
} from "../../../server/queries/experiments";

export async function GET() {
  try {
    const experiments = await getExperiments();
    return Response.json(experiments);
  } catch (error) {
    console.error("Error: couldn't fetch experiments:", error);
    return Response.json(
      { error: "couldn't fetch experiments" },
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

  const experiment = {
    Experiment_No: body.Experiment_No,
    Name: body.Name.trim(),
    Status: body.Status.trim(),
    Date: body.Date,
    Results: body.Results.trim(),
    Lab_No: body.Lab_No,
    Project_Id: body.Project_Id,
  };

  try {
    const toAdd = await createExperiment(experiment);
    return Response.json(toAdd, { status: 201 });
  } catch (error) {
    console.error("Failed to create experiment:", error);
    if (typeof error === "object" && error !== null && "code" in error) {
      if (error.code === "23503")
        return Response.json(
          { error: "Lab or project does not exist." },
          { status: 400 },
        );
      if (error.code === "23505")
        return Response.json(
          { error: "Experiment number already exists." },
          { status: 409 },
        );
    }
    return Response.json(
      { error: "Could not create experiment" },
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

  const experiment = {
    Experiment_No: body.Experiment_No,
    Name: body.Name.trim(),
    Status: body.Status.trim(),
    Date: body.Date,
    Results: body.Results.trim(),
    Lab_No: body.Lab_No,
    Project_Id: body.Project_Id,
  };

  try {
    const toUpdate = await updateExperiment(experiment);
    if (!toUpdate)
      return Response.json({ error: "Experiment not found." }, { status: 404 });
    return Response.json(toUpdate, { status: 200 });
  } catch (error) {
    console.error("Failed to update experiment:", error);
    if (typeof error === "object" && error !== null && "code" in error) {
      if (error.code === "23503")
        return Response.json(
          { error: "Lab or project does not exist." },
          { status: 400 },
        );
    }
    return Response.json(
      { error: "Could not update experiment" },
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
    !Number.isInteger(body.Experiment_No) ||
    body.Experiment_No < 1 ||
    body.Experiment_No > 2147483647
  ) {
    return Response.json(
      { error: "Enter a valid experiment number." },
      { status: 400 },
    );
  }

  try {
    const deleted = await deleteExperiment({
      Experiment_No: body.Experiment_No,
    });
    if (!deleted)
      return Response.json({ error: "Experiment not found." }, { status: 404 });
    return Response.json(deleted, { status: 200 });
  } catch (error) {
    console.error("Failed to delete experiment:", error);
    return Response.json(
      { error: "Could not delete experiment." },
      { status: 500 },
    );
  }
}
