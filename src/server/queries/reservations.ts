import { pool } from "../db";

export async function getReservations() {
  const reservations = await pool.query(`
    SELECT
      res.Reservation_Id AS "Reservation_Id",
      res.Equipment_Id   AS "Equipment_Id",
      e.Name             AS "Equipment_Name",
      e.Lab_No           AS "Lab_No",
      l.Name             AS "Lab_Name",
      l.Location         AS "Lab_Location",
      res.Researcher_Id  AS "Researcher_Id",
      r.Name             AS "Researcher_Name",
      res.Start_Time     AS "Start_Time",
      res.End_Time       AS "End_Time"
    FROM RESERVATION res
      LEFT JOIN EQUIPMENT e  ON res.Equipment_Id  = e.Equipment_Id
      LEFT JOIN LAB l        ON e.Lab_No          = l.Lab_No
      LEFT JOIN RESEARCHER r ON res.Researcher_Id = r.Id
    ORDER BY res.Reservation_Id ASC`);
  return reservations.rows;
}

export async function createReservation(newReservation: {
  Reservation_Id: number;
  Equipment_Id: number;
  Researcher_Id: number;
  Start_Time: string;
  End_Time: string;
}) {
  const insert = await pool.query(
    `INSERT INTO RESERVATION (Reservation_Id, Equipment_Id, Researcher_Id, Start_Time, End_Time)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING
       Reservation_Id AS "Reservation_Id",
       Equipment_Id   AS "Equipment_Id",
       Researcher_Id  AS "Researcher_Id",
       Start_Time     AS "Start_Time",
       End_Time       AS "End_Time"`,
    [
      newReservation.Reservation_Id,
      newReservation.Equipment_Id,
      newReservation.Researcher_Id,
      newReservation.Start_Time,
      newReservation.End_Time,
    ],
  );
  return insert.rows[0];
}

export async function updateReservation(target: {
  Reservation_Id: number;
  Equipment_Id: number;
  Researcher_Id: number;
  Start_Time: string;
  End_Time: string;
}) {
  const update = await pool.query(
    `UPDATE RESERVATION
     SET Equipment_Id = $2, Researcher_Id = $3, Start_Time = $4, End_Time = $5
     WHERE Reservation_Id = $1
     RETURNING
       Reservation_Id AS "Reservation_Id",
       Equipment_Id   AS "Equipment_Id",
       Researcher_Id  AS "Researcher_Id",
       Start_Time     AS "Start_Time",
       End_Time       AS "End_Time"`,
    [
      target.Reservation_Id,
      target.Equipment_Id,
      target.Researcher_Id,
      target.Start_Time,
      target.End_Time,
    ],
  );
  return update.rows[0];
}

export async function deleteReservation(reservation: {
  Reservation_Id: number;
}) {
  const result = await pool.query(
    `DELETE FROM RESERVATION WHERE Reservation_Id = $1
     RETURNING
       Reservation_Id AS "Reservation_Id",
       Equipment_Id   AS "Equipment_Id",
       Researcher_Id  AS "Researcher_Id",
       Start_Time     AS "Start_Time",
       End_Time       AS "End_Time"`,
    [reservation.Reservation_Id],
  );
  return result.rows[0];
}
