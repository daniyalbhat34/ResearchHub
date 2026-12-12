import {
  createReservation,
  deleteReservation,
  getReservations,
  updateReservation,
} from "../../../server/queries/reservations";

export async function GET() {
  try {
    const reservations = await getReservations();
    return Response.json(reservations);
  } catch (error) {
    console.error("Error: couldn't fetch reservations:", error);
    return Response.json(
      { error: "couldn't fetch reservations" },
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

  const reservation = {
    Reservation_Id: body.Reservation_Id,
    Equipment_Id: body.Equipment_Id,
    Researcher_Id: body.Researcher_Id,
    Start_Time: body.Start_Time,
    End_Time: body.End_Time,
  };

  try {
    const toAdd = await createReservation(reservation);
    return Response.json(toAdd, { status: 201 });
  } catch (error) {
    console.error("Failed to create reservation:", error);
    if (typeof error === "object" && error !== null && "code" in error) {
      if (error.code === "23503")
        return Response.json(
          { error: "Equipment or researcher does not exist." },
          { status: 400 },
        );
      if (error.code === "23505")
        return Response.json(
          { error: "Reservation ID already exists." },
          { status: 409 },
        );
    }
    return Response.json(
      { error: "Could not create reservation" },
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

  const reservation = {
    Reservation_Id: body.Reservation_Id,
    Equipment_Id: body.Equipment_Id,
    Researcher_Id: body.Researcher_Id,
    Start_Time: body.Start_Time,
    End_Time: body.End_Time,
  };

  try {
    const toUpdate = await updateReservation(reservation);
    if (!toUpdate)
      return Response.json(
        { error: "Reservation not found." },
        { status: 404 },
      );
    return Response.json(toUpdate, { status: 200 });
  } catch (error) {
    console.error("Failed to update reservation:", error);
    if (typeof error === "object" && error !== null && "code" in error) {
      if (error.code === "23503")
        return Response.json(
          { error: "Equipment or researcher does not exist." },
          { status: 400 },
        );
    }
    return Response.json(
      { error: "Could not update reservation" },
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
    !Number.isInteger(body.Reservation_Id) ||
    body.Reservation_Id < 1 ||
    body.Reservation_Id > 2147483647
  ) {
    return Response.json(
      { error: "Enter a valid reservation id." },
      { status: 400 },
    );
  }

  try {
    const deleted = await deleteReservation({
      Reservation_Id: body.Reservation_Id,
    });
    if (!deleted)
      return Response.json(
        { error: "Reservation not found." },
        { status: 404 },
      );
    return Response.json(deleted, { status: 200 });
  } catch (error) {
    console.error("Failed to delete reservation:", error);
    return Response.json(
      { error: "Could not delete reservation." },
      { status: 500 },
    );
  }
}
