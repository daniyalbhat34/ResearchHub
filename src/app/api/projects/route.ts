import {
  createProject,
  deleteProject,
  getProjects,
  updateProject,
} from "../../../server/queries/projects";

export async function GET() {
  try {
    const projects = await getProjects();
    return Response.json(projects);
  } catch (error) {
    console.error("Error: couldn't fetch projects:", error);
    return Response.json({ error: "couldn't fetch projects" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid JSON" }, { status: 400 });
  }

  const project = {
    Project_Id: body.Project_Id,
    Title: body.Title.trim(),
    Start_Date: body.Start_Date,
    Description: body.Description.trim(),
    Lab_No: body.Lab_No,
  };

  try {
    const toAdd = await createProject(project);
    return Response.json(toAdd, { status: 201 });
  } catch (error) {
    console.error("Failed to create project:", error);
    if (typeof error === "object" && error !== null && "code" in error) {
      if (error.code === "23503")
        return Response.json({ error: "Lab does not exist." }, { status: 400 });
      if (error.code === "23505")
        return Response.json(
          { error: "Project ID already exists." },
          { status: 409 },
        );
    }
    return Response.json(
      { error: "Could not create project" },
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

  const project = {
    Project_Id: body.Project_Id,
    Title: body.Title.trim(),
    Start_Date: body.Start_Date,
    Description: body.Description.trim(),
    Lab_No: body.Lab_No,
  };

  try {
    const toUpdate = await updateProject(project);
    if (!toUpdate)
      return Response.json({ error: "Project not found." }, { status: 404 });
    return Response.json(toUpdate, { status: 200 });
  } catch (error) {
    console.error("Failed to update project:", error);
    if (typeof error === "object" && error !== null && "code" in error) {
      if (error.code === "23503")
        return Response.json({ error: "Lab does not exist." }, { status: 400 });
    }
    return Response.json(
      { error: "Could not update project" },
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
    !Number.isInteger(body.Project_Id) ||
    body.Project_Id < 1 ||
    body.Project_Id > 2147483647
  ) {
    return Response.json(
      { error: "Enter a valid project id." },
      { status: 400 },
    );
  }

  try {
    const deleted = await deleteProject({ Project_Id: body.Project_Id });
    if (!deleted)
      return Response.json({ error: "Project not found." }, { status: 404 });
    return Response.json(deleted, { status: 200 });
  } catch (error) {
    console.error("Failed to delete project:", error);
    return Response.json(
      { error: "Could not delete project." },
      { status: 500 },
    );
  }
}
