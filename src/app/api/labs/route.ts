import {pool} from "../../../server/db"
import { createLab, getLabs } from "../../../server/queries/labs";

export async function GET(){
  try {
    const labs = await getLabs();
    return Response.json(labs)
  }
  catch (error) {
    console.error("Error: couldn't fetch labs:", error)
    return Response.json( {error: "couldn't fetch labs"}, {status: 500}, );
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

  const lab = {
    Lab_No: body.Lab_No.trim(),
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
export async function PUT(){
  const labs = await pool.query("SELECT NOW()");
  return Response.json(labs.rows)
}

// Delete row
export async function DELETE(){
  const labs = await pool.query("SELECT NOW()");
  return Response.json(labs.rows)
}