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

export async function updateLab(lab: {
  Lab_No: number;
  Name: string;
  Department: string;
  Location: string;
}) {
  const updateLabs = await pool.query(
    `UPDATE LAB
     SET Name = $2, Department = $3, Location = $4 WHERE Lab_No = $1
     RETURNING
       Lab_No AS "Lab_No",
       Name AS "Name",
       Department AS "Department",
       Location AS "Location"`,
    [lab.Lab_No, lab.Name, lab.Department, lab.Location],
  );

  return updateLabs.rows[0];
}

export async function deleteLab(lab: { Lab_No: number }) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const existing = await client.query(
      `SELECT Lab_No
       FROM LAB
       WHERE Lab_No = $1
       FOR UPDATE`,
      [lab.Lab_No],
    );

    if (existing.rows.length === 0) {
      await client.query("ROLLBACK");
      return undefined;
    }

    await client.query("DELETE FROM INVITATION WHERE Lab_No = $1", [
      lab.Lab_No,
    ]);

    await client.query("DELETE FROM LAB_MEMBERSHIP WHERE Lab_No = $1", [
      lab.Lab_No,
    ]);

    await client.query("DELETE FROM WORKS_IN WHERE Lab_No = $1", [lab.Lab_No]);

    const result = await client.query(
      `DELETE FROM LAB
       WHERE Lab_No = $1
       RETURNING Lab_No AS "Lab_No"`,
      [lab.Lab_No],
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
