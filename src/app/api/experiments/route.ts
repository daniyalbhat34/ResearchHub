import {
  createExperiment,
  deleteExperiment,
  getExperiments,
  updateExperiment,
  type ExperimentInput,
} from "../../../server/queries/experiments";

function isValidId(id: unknown): id is number {
  return (
    typeof id === "number" &&
    Number.isInteger(id) &&
    id >= 1 &&
    id <= 2147483647
  );
}

async function parseExperiment(
  request: Request,
): Promise<ExperimentInput | null> {
  const body = await request.json().catch(() => null);

  if (
    !body ||
    !isValidId(body.Experiment_No) ||
    !isValidId(body.Lab_No) ||
    !isValidId(body.Project_Id) ||
    typeof body.Name !== "string" ||
    typeof body.Status !== "string" ||
    typeof body.Date !== "string" ||
    typeof body.Results !== "string" ||
    !Array.isArray(body.Researcher_Ids) ||
    !body.Researcher_Ids.every(isValidId)
  ) {
    return null;
  }

  const statuses = ["Queued", "Running", "Completed", "Failed"];

  if (
    !body.Name.trim() ||
    body.Name.trim().length > 255 ||
    !statuses.includes(body.Status.trim()) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(body.Date) ||
    body.Researcher_Ids.length > 100
  ) {
    return null;
  }

  return {
    Experiment_No: body.Experiment_No,
    Name: body.Name.trim(),
    Status: body.Status.trim(),
    Date: body.Date,
    Results: body.Results.trim(),
    Lab_No: body.Lab_No,
    Project_Id: body.Project_Id,
    Researcher_Ids: [...new Set<number>(body.Researcher_Ids)],
  };
}

export async function GET() {
  try {
    const experiments = await getExperiments();

    return Response.json(experiments);
  } catch (error) {
    console.error("Failed to fetch experiments:", error);

    return Response.json(
      { error: "Could not fetch experiments." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const experiment = await parseExperiment(request);

  if (!experiment) {
    return Response.json(
      { error: "Invalid experiment information." },
      { status: 400 },
    );
  }

  try {
    const result = await createExperiment(experiment);

    return Response.json(result, { status: 201 });
  } catch (error) {
    console.error("Failed to create experiment:", error);

    if (typeof error === "object" && error !== null && "code" in error) {
      if (error.code === "23503") {
        return Response.json(
          { error: "Lab, project, or researcher does not exist." },
          { status: 400 },
        );
      }

      if (error.code === "23505") {
        return Response.json(
          { error: "Experiment number already exists." },
          { status: 409 },
        );
      }

      if (error.code === "22008" || error.code === "22007") {
        return Response.json(
          { error: "Invalid experiment date." },
          { status: 400 },
        );
      }
    }

    return Response.json(
      { error: "Could not create experiment." },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  const experiment = await parseExperiment(request);

  if (!experiment) {
    return Response.json(
      { error: "Invalid experiment information." },
      { status: 400 },
    );
  }

  try {
    const result = await updateExperiment(experiment);

    if (!result) {
      return Response.json({ error: "Experiment not found." }, { status: 404 });
    }

    return Response.json(result);
  } catch (error) {
    console.error("Failed to update experiment:", error);

    if (typeof error === "object" && error !== null && "code" in error) {
      if (error.code === "23503") {
        return Response.json(
          { error: "Lab, project, or researcher does not exist." },
          { status: 400 },
        );
      }

      if (error.code === "22008" || error.code === "22007") {
        return Response.json(
          { error: "Invalid experiment date." },
          { status: 400 },
        );
      }
    }

    return Response.json(
      { error: "Could not update experiment." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  const body = await request.json().catch(() => null);

  if (!body || !isValidId(body.Experiment_No)) {
    return Response.json(
      { error: "Enter a valid experiment number." },
      { status: 400 },
    );
  }

  try {
    const result = await deleteExperiment({
      Experiment_No: body.Experiment_No,
    });

    if (!result) {
      return Response.json({ error: "Experiment not found." }, { status: 404 });
    }

    return Response.json(result);
  } catch (error) {
    console.error("Failed to delete experiment:", error);

    return Response.json(
      { error: "Could not delete experiment." },
      { status: 500 },
    );
  }
}
