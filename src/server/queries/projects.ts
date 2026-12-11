import { pool } from "../db";

export async function getProjects() {
  const projects = await pool.query(`
    SELECT
      p.Project_Id  AS "Project_Id",
      p.Title       AS "Title",
      p.Start_Date  AS "Start_Date",
      p.Description AS "Description",
      p.Lab_No      AS "Lab_No",
      l.Name        AS "Lab_Name",
      COALESCE(
        JSON_AGG(
          JSONB_BUILD_OBJECT('Id', r.Id, 'Name', r.Name)
          ORDER BY r.Id
        ) FILTER (WHERE r.Id IS NOT NULL),
        '[]'::json
      ) AS "Researchers"
    FROM PROJECT p
      LEFT JOIN LAB l        ON p.Lab_No     = l.Lab_No
      LEFT JOIN WORK_ON w    ON p.Project_Id = w.Project_Id
      LEFT JOIN RESEARCHER r ON w.Id         = r.Id
    GROUP BY p.Project_Id, p.Title, p.Start_Date, p.Description, p.Lab_No, l.Name
    ORDER BY p.Project_Id ASC`);
  return projects.rows;
}

export async function createProject(newProject: {
  Project_Id: number;
  Title: string;
  Start_Date: string;
  Description: string;
  Lab_No: number;
}) {
  const insert = await pool.query(
    `INSERT INTO PROJECT (Project_Id, Title, Start_Date, Description, Lab_No)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING
       Project_Id  AS "Project_Id",
       Title       AS "Title",
       Start_Date  AS "Start_Date",
       Description AS "Description",
       Lab_No      AS "Lab_No"`,
    [
      newProject.Project_Id,
      newProject.Title,
      newProject.Start_Date,
      newProject.Description,
      newProject.Lab_No,
    ],
  );
  return insert.rows[0];
}

export async function updateProject(target: {
  Project_Id: number;
  Title: string;
  Start_Date: string;
  Description: string;
  Lab_No: number;
}) {
  const update = await pool.query(
    `UPDATE PROJECT
     SET Title = $2, Start_Date = $3, Description = $4, Lab_No = $5
     WHERE Project_Id = $1
     RETURNING
       Project_Id  AS "Project_Id",
       Title       AS "Title",
       Start_Date  AS "Start_Date",
       Description AS "Description",
       Lab_No      AS "Lab_No"`,
    [target.Project_Id, target.Title, target.Start_Date, target.Description, target.Lab_No],
  );
  return update.rows[0];
}

// Deletes this project's experiments (+ PERFORMS / REQUIRES),
// WORK_ON entries, publications (+ AUTHORS), then the project itself.
export async function deleteProject(project: { Project_Id: number }) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Experiments of this project
    const expRes = await client.query(
      "SELECT Experiment_No FROM EXPERIMENT WHERE Project_Id = $1",
      [project.Project_Id],
    );
    const expNos: number[] = expRes.rows.map((r) => r.Experiment_No);
    if (expNos.length > 0) {
      await client.query(
        "DELETE FROM PERFORMS WHERE Experiment_No = ANY($1::int[])",
        [expNos],
      );
      await client.query(
        "DELETE FROM REQUIRES WHERE Experiment_No = ANY($1::int[])",
        [expNos],
      );
      await client.query(
        "DELETE FROM EXPERIMENT WHERE Experiment_No = ANY($1::int[])",
        [expNos],
      );
    }

    // Publications of this project
    const pubRes = await client.query(
      "SELECT Publication_No FROM PUBLICATION WHERE Project_Id = $1",
      [project.Project_Id],
    );
    const pubNos: number[] = pubRes.rows.map((r) => r.Publication_No);
    if (pubNos.length > 0) {
      await client.query(
        "DELETE FROM AUTHORS WHERE Publication_No = ANY($1::int[])",
        [pubNos],
      );
      await client.query(
        "DELETE FROM PUBLICATION WHERE Publication_No = ANY($1::int[])",
        [pubNos],
      );
    }

    // WORK_ON entries
    await client.query(
      "DELETE FROM WORK_ON WHERE Project_Id = $1",
      [project.Project_Id],
    );

    const result = await client.query(
      `DELETE FROM PROJECT WHERE Project_Id = $1
       RETURNING
         Project_Id  AS "Project_Id",
         Title       AS "Title",
         Start_Date  AS "Start_Date",
         Description AS "Description",
         Lab_No      AS "Lab_No"`,
      [project.Project_Id],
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