import { pool } from "../db";

export async function getLabs() {
  const labs = await pool.query(`SELECT
  Lab_No AS "Lab_No",
  Name AS "Name",
  Department AS "Department",
  Location AS "Location"
  FROM LAB
  ORDER BY Lab_No ASC`);
  return labs.rows;
}

export async function createLab(lab: {
  Lab_No: number;
  Name: string;
  Department: string;
  Location: string;
}) {
  const insertLabs = await pool.query(
    `INSERT INTO LAB (Lab_No, Name, Department, Location)
     VALUES ($1, $2, $3, $4)
     RETURNING
       Lab_No AS "Lab_No",
       Name AS "Name",
       Department AS "Department",
       Location AS "Location"`,
    [lab.Lab_No, lab.Name, lab.Department, lab.Location],
  );

  return insertLabs.rows[0];
}
