import { pool } from "../db";

type ProjectInput = {
  Project_Id: number;
  Title: string;
  Start_Date: string;
  Description: string;
  Lab_No: number;
};

// Shared SELECT so list and individual responses have the same fields.
const projectSelect = `
  SELECT
    P.Project_Id AS "Project_Id",
    P.Title AS "Title",
    TO_CHAR(P.Start_Date, 'YYYY-MM-DD') AS "Start_Date",
    P.Description AS "Description",
    P.Lab_No AS "Lab_No",
    L.Name AS "Lab_Name",
    COALESCE(
      JSON_AGG(
        JSONB_BUILD_OBJECT('Id', R.Id, 'Name', R.Name)
        ORDER BY R.Id
      ) FILTER (WHERE R.Id IS NOT NULL),
      '[]'::json
    ) AS "Researchers"
  FROM PROJECT P
  JOIN LAB L ON L.Lab_No = P.Lab_No
  LEFT JOIN WORK_ON W ON W.Project_Id = P.Project_Id
  LEFT JOIN RESEARCHER R ON R.Id = W.Id
`;

const projectGroup = `
  GROUP BY
    P.Project_Id,
    P.Title,
    P.Start_Date,
    P.Description,
    P.Lab_No,
    L.Name
`;

export async function getProjects() {
  const result = await pool.query(`
    ${projectSelect}
    ${projectGroup}
    ORDER BY P.Project_Id ASC
  `);

  return result.rows;
}

export async function getProjectById(projectId: number) {
  const result = await pool.query(
    `${projectSelect}
     WHERE P.Project_Id = $1
     ${projectGroup}`,
    [projectId],
  );

  return result.rows[0];
}

export async function createProject(project: ProjectInput) {
  await pool.query(
    `INSERT INTO PROJECT
       (Project_Id, Title, Start_Date, Description, Lab_No)
     VALUES ($1, $2, $3, $4, $5)`,
    [
      project.Project_Id,
      project.Title,
      project.Start_Date,
      project.Description,
      project.Lab_No,
    ],
  );

  // Return the joined fields needed by the frontend.
  return getProjectById(project.Project_Id);
}

export async function updateProject(project: ProjectInput) {
  const result = await pool.query(
    `UPDATE PROJECT
     SET Title = $2,
         Start_Date = $3,
         Description = $4,
         Lab_No = $5
     WHERE Project_Id = $1
     RETURNING Project_Id`,
    [
      project.Project_Id,
      project.Title,
      project.Start_Date,
      project.Description,
      project.Lab_No,
    ],
  );

  if (result.rows.length === 0) {
    return undefined;
  }

  return getProjectById(project.Project_Id);
}

export async function deleteProject(project: { Project_Id: number }) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const existing = await client.query(
      `SELECT Project_Id
       FROM PROJECT
       WHERE Project_Id = $1
       FOR UPDATE`,
      [project.Project_Id],
    );

    if (existing.rows.length === 0) {
      await client.query("ROLLBACK");
      return undefined;
    }

    // Remove project assignments, not researchers.
    await client.query("DELETE FROM WORK_ON WHERE Project_Id = $1", [
      project.Project_Id,
    ]);

    // Existing experiments or publications block deletion.
    const result = await client.query(
      `DELETE FROM PROJECT
       WHERE Project_Id = $1
       RETURNING Project_Id AS "Project_Id"`,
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
