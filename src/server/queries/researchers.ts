import { pool } from "../db";

export type ResearcherInput = {
  Id: number;
  Name: string;
  Email: string;
  Address: string;
  Position: string;
  Lab_Nos: number[];
};

export async function getResearchers() {
  const researchers = await pool.query(`
    SELECT
      R.Id AS "Id",
      R.Name AS "Name",
      R.Email AS "Email",
      R.Address AS "Address",
      R.Position AS "Position",

      TO_JSON(ARRAY(
        SELECT JSON_BUILD_OBJECT(
          'Lab_No', L.Lab_No,
          'Name', L.Name,
          'Department', L.Department
        )
        FROM WORKS_IN W
        JOIN LAB L ON W.Lab_No = L.Lab_No
        WHERE W.Id = R.Id
        ORDER BY L.Lab_No
      )) AS "Labs"

    FROM RESEARCHER R
    ORDER BY R.Id ASC
  `);

  return researchers.rows;
}

export async function createResearcher(researcher: ResearcherInput) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `INSERT INTO RESEARCHER (Id, Name, Email, Address, Position)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING
         Id AS "Id",
         Name AS "Name",
         Email AS "Email",
         Address AS "Address",
         Position AS "Position"`,
      [
        researcher.Id,
        researcher.Name,
        researcher.Email,
        researcher.Address,
        researcher.Position,
      ],
    );

    // Assign researcher to selected labs
    for (const labNo of researcher.Lab_Nos) {
      await client.query(
        `INSERT INTO WORKS_IN (Id, Lab_No)
         VALUES ($1, $2)`,
        [researcher.Id, labNo],
      );
    }

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function updateResearcher(researcher: ResearcherInput) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `UPDATE RESEARCHER
       SET Name = $2,
           Email = $3,
           Address = $4,
           Position = $5
       WHERE Id = $1
       RETURNING
         Id AS "Id",
         Name AS "Name",
         Email AS "Email",
         Address AS "Address",
         Position AS "Position"`,
      [
        researcher.Id,
        researcher.Name,
        researcher.Email,
        researcher.Address,
        researcher.Position,
      ],
    );

    if (result.rows.length === 0) {
      await client.query("ROLLBACK");
      return undefined;
    }

    // Remove previous lab assignments
    await client.query("DELETE FROM WORKS_IN WHERE Id = $1", [researcher.Id]);

    // Insert updated lab assignments
    for (const labNo of researcher.Lab_Nos) {
      await client.query(
        `INSERT INTO WORKS_IN (Id, Lab_No)
         VALUES ($1, $2)`,
        [researcher.Id, labNo],
      );
    }

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function deleteResearcher(researcher: { Id: number }) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const existing = await client.query(
      `SELECT Id
       FROM RESEARCHER
       WHERE Id = $1
       FOR UPDATE`,
      [researcher.Id],
    );

    if (existing.rows.length === 0) {
      await client.query("ROLLBACK");
      return undefined;
    }

    // Remove researcher associations
    await client.query("DELETE FROM PERFORMS WHERE Id = $1", [researcher.Id]);

    await client.query("DELETE FROM WORKS_IN WHERE Id = $1", [researcher.Id]);

    await client.query("DELETE FROM WORK_ON WHERE Id = $1", [researcher.Id]);

    await client.query("DELETE FROM AUTHORS WHERE Id = $1", [researcher.Id]);

    // Preserve the linked application account
    await client.query(
      `UPDATE APP_USER
       SET Researcher_Id = NULL
       WHERE Researcher_Id = $1`,
      [researcher.Id],
    );

    const result = await client.query(
      `DELETE FROM RESEARCHER
       WHERE Id = $1
       RETURNING Id AS "Id"`,
      [researcher.Id],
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
