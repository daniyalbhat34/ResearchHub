import { pool } from "../db";

export async function getResearchers() {
  const researchers = await pool.query(`
    SELECT
      r.Id        AS "Id",
      r.Name      AS "Name",
      r.Email     AS "Email",
      r.Address   AS "Address",
      r.Position  AS "Position",
      COALESCE(
        JSON_AGG(
          JSONB_BUILD_OBJECT('Lab_No', l.Lab_No, 'Name', l.Name)
          ORDER BY l.Lab_No
        ) FILTER (WHERE l.Lab_No IS NOT NULL),
        '[]'::json
      ) AS "Labs"
    FROM RESEARCHER r
      LEFT JOIN WORKS_IN w ON r.Id     = w.Id
      LEFT JOIN LAB l      ON w.Lab_No = l.Lab_No
    GROUP BY r.Id, r.Name, r.Email, r.Address, r.Position
    ORDER BY r.Id ASC`);
  return researchers.rows;
}

export async function createResearcher(newResearcher: {
  Id: number;
  Name: string;
  Email: string;
  Address: string;
  Position: string;
}) {
  const insert = await pool.query(
    `INSERT INTO RESEARCHER (Id, Name, Email, Address, Position)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING
       Id       AS "Id",
       Name     AS "Name",
       Email    AS "Email",
       Address  AS "Address",
       Position AS "Position"`,
    [
      newResearcher.Id,
      newResearcher.Name,
      newResearcher.Email,
      newResearcher.Address,
      newResearcher.Position,
    ],
  );
  return insert.rows[0];
}

export async function updateResearcher(target: {
  Id: number;
  Name: string;
  Email: string;
  Address: string;
  Position: string;
}) {
  const update = await pool.query(
    `UPDATE RESEARCHER
     SET Name = $2, Email = $3, Address = $4, Position = $5
     WHERE Id = $1
     RETURNING
       Id       AS "Id",
       Name     AS "Name",
       Email    AS "Email",
       Address  AS "Address",
       Position AS "Position"`,
    [target.Id, target.Name, target.Email, target.Address, target.Position],
  );
  return update.rows[0];
}

// Deletes experiments where this researcher was the only performer,
// then clears their remaining associations and deletes the researcher.
export async function deleteResearcher(researcher: { Id: number }) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Experiments where this researcher is the sole performer
    const soloRes = await client.query(
      `SELECT p.Experiment_No
       FROM PERFORMS p
       WHERE p.Id = $1
         AND NOT EXISTS (
           SELECT 1 FROM PERFORMS p2
           WHERE p2.Experiment_No = p.Experiment_No
             AND p2.Id <> $1
         )`,
      [researcher.Id],
    );
    const soloNos: number[] = soloRes.rows.map((r) => r.Experiment_No);

    // Remove this researcher from every experiment
    await client.query("DELETE FROM PERFORMS WHERE Id = $1", [researcher.Id]);

    // Delete experiments that had no other performers, plus their REQUIRES rows
    if (soloNos.length > 0) {
      await client.query(
        "DELETE FROM REQUIRES WHERE Experiment_No = ANY($1::int[])",
        [soloNos],
      );
      await client.query(
        "DELETE FROM EXPERIMENT WHERE Experiment_No = ANY($1::int[])",
        [soloNos],
      );
    }

    // Other associations
    await client.query("DELETE FROM WORKS_IN WHERE Id = $1", [researcher.Id]);
    await client.query("DELETE FROM WORK_ON  WHERE Id = $1", [researcher.Id]);
    await client.query("DELETE FROM AUTHORS  WHERE Id = $1", [researcher.Id]);

    // Detach linked app account (keep the account)
    await client.query(
      "UPDATE APP_USER SET Researcher_Id = NULL WHERE Researcher_Id = $1",
      [researcher.Id],
    );

    const result = await client.query(
      `DELETE FROM RESEARCHER WHERE Id = $1
       RETURNING
         Id       AS "Id",
         Name     AS "Name",
         Email    AS "Email",
         Address  AS "Address",
         Position AS "Position"`,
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
