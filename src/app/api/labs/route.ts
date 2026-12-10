import {pool} from "../../../server/db"
import { createLab, deleteLab, getLabs, updateLab } from "../../../server/queries/labs";

export async function GET(){
  try {
    const labs = await getLabs();
    return Response.json(labs);
  }
  catch (error) {
    console.error("Error: failed to fetch labs:", error)
    return Response.json( {error: "failed to fetch labs"}, {status: 500}, );
  }
}

// Add item
export async function POST(request: Request){
  let body
  try {
    body = await request.json();
  }
  catch (error) {
    console.error("Error: invalid JSON", error)
    return Response.json( 
      {error: "invalid JSON"}, 
      {status: 400},
    );
  }

  // Setup the "lab" variable to pass to our actual SQL queries
  const lab = {
    Lab_No: body.Lab_No,
    Name: body.Name.trim(),
    Department: body.Department.trim(),
    Location: body.Location.trim()
  }

  try {
    const labToAdd = await createLab(lab);
    return Response.json(labToAdd, {status: 201});
  }
  catch (error) {
    console.error("Failed to create lab:", error);

    return Response.json(
      { error: "Could not create lab" },
      { status: 500 },
    );

  }
}

// Change something in-place
export async function PUT(request: Request){
  let body
  try {
    body = await request.json();
  }
  catch (error) {
    console.error("Error: invalid JSON", error)
    return Response.json( 
      {error: "invalid JSON"}, 
      {status: 400},
    );
  }

  // Setup the "lab" variable to pass to our actual SQL queries
  const lab = {
    Lab_No: body.Lab_No,
    Name: body.Name.trim(),
    Department: body.Department.trim(),
    Location: body.Location.trim()
  }

  try {
    const labToAdd = await updateLab(lab);
    return Response.json(labToAdd, {status: 201});
  }
  catch (error) {
    console.error("Failed to update lab:", error);

    return Response.json(
      { error: "Could not update lab" },
      { status: 500 },
    );

  }
}

// Delete row
export async function DELETE(request: Request){
  let body
  try {
    body = await request.json();
  }
  catch (error) {
    console.error("Error: invalid JSON", error)
    return Response.json( 
      {error: "invalid JSON"}, 
      {status: 400},
    );
  }

  // Setup the "lab" variable to pass to our actual SQL queries
  const lab = {
    Lab_No: body.Lab_No
  }

  try {
    const labToAdd = await deleteLab(lab);
    return Response.json(labToAdd, {status: 201});
  }
  catch (error) {
    console.error("Failed to delete lab:", error);

    return Response.json(
      { error: "Could not delete lab" },
      { status: 500 },
    );

  }
}