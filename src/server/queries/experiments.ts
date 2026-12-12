import { pool } from "../db";

export type ExperimentInput = {
  Experiment_No: number;
  Name: string;
  Status: string;
  Date: string;
  Results: string;
  Lab_No: number;
  Project_Id: number;
  Researcher_Ids: number[];
};

const experimentSelect = `
  SELECT
    E.Experiment_No AS "Experiment_No",
    E.Name AS "Name",
    E.Status AS "Status",
    TO_CHAR(E.Date, 'YYYY-MM-DD') AS "Date",
    E.Results AS "Results",
    E.Lab_No AS "Lab_No",
    E.Project_Id AS "Project_Id",
    L.Name AS "Lab_Name",
    P.Title AS "Project_Title",

    COALESCE(
      STRING_AGG(R.Name, ', ' ORDER BY R.Id),
      ''
    ) AS "Researchers",

    COALESCE(
      ARRAY_AGG(R.Id ORDER BY R.Id)
        FILTER (WHERE R.Id IS NOT NULL),
      ARRAY[]::int[]
    ) AS "Researcher_Ids"

  FROM EXPERIMENT E
  JOIN LAB L ON E.Lab_No = L.Lab_No
  JOIN PROJECT P ON E.Project_Id = P.Project_Id
  JOIN PERFORMS PF ON E.Experiment_No = PF.Experiment_No
  JOIN RESEARCHER R ON PF.Id = R.Id
`;

const experimentGroup = `
  GROUP BY
    E.Experiment_No,
    E.Name,
    E.Status,
    E.Date,
    E.Results,
    E.Lab_No,
    E.Project_Id,
    L.Name,
    P.Title
`;

export async function getExperiments() {
  const result = await pool.query(`
    ${experimentSelect}
    ${experimentGroup}
    ORDER BY E.Experiment_No ASC
  `);

  return result.rows;
}

export async function createExperiment(experiment: ExperimentInput) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Create experiment
    await client.query(
      `INSERT INTO EXPERIMENT
       (Experiment_No, Name, Status, Date, Results, Lab_No, Project_Id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        experiment.Experiment_No,
        experiment.Name,
        experiment.Status,
        experiment.Date,
        experiment.Results,
        experiment.Lab_No,
        experiment.Project_Id,
      ],
    );

    // Assign researchers to the experiment
    for (const researcherId of experiment.Researcher_Ids) {
      await client.query(
        `INSERT INTO PERFORMS (Id, Experiment_No)
         VALUES ($1, $2)`,
        [researcherId, experiment.Experiment_No],
      );
    }

    // Retrieve complete experiment information
    const result = await client.query(
      `${experimentSelect}
       WHERE E.Experiment_No = $1
       ${experimentGroup}`,
      [experiment.Experiment_No],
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

export async function updateExperiment(experiment: ExperimentInput) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Update experiment information
    const update = await client.query(
      `UPDATE EXPERIMENT
       SET Name = $2,
           Status = $3,
           Date = $4,
           Results = $5,
           Lab_No = $6,
           Project_Id = $7
       WHERE Experiment_No = $1
       RETURNING Experiment_No`,
      [
        experiment.Experiment_No,
        experiment.Name,
        experiment.Status,
        experiment.Date,
        experiment.Results,
        experiment.Lab_No,
        experiment.Project_Id,
      ],
    );

    if (update.rows.length === 0) {
      await client.query("ROLLBACK");
      return undefined;
    }

    // Remove previous researcher assignments
    await client.query("DELETE FROM PERFORMS WHERE Experiment_No = $1", [
      experiment.Experiment_No,
    ]);

    // Insert updated researcher assignments
    for (const researcherId of experiment.Researcher_Ids) {
      await client.query(
        `INSERT INTO PERFORMS (Id, Experiment_No)
         VALUES ($1, $2)`,
        [researcherId, experiment.Experiment_No],
      );
    }

    // Retrieve updated experiment information
    const result = await client.query(
      `${experimentSelect}
       WHERE E.Experiment_No = $1
       ${experimentGroup}`,
      [experiment.Experiment_No],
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

export async function deleteExperiment(experiment: { Experiment_No: number }) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const existing = await client.query(
      `SELECT Experiment_No
       FROM EXPERIMENT
       WHERE Experiment_No = $1
       FOR UPDATE`,
      [experiment.Experiment_No],
    );

    if (existing.rows.length === 0) {
      await client.query("ROLLBACK");
      return undefined;
    }

    // Remove researcher assignments
    await client.query("DELETE FROM PERFORMS WHERE Experiment_No = $1", [
      experiment.Experiment_No,
    ]);

    // Remove equipment assignments
    await client.query("DELETE FROM REQUIRES WHERE Experiment_No = $1", [
      experiment.Experiment_No,
    ]);

    // Delete experiment
    const result = await client.query(
      `DELETE FROM EXPERIMENT
       WHERE Experiment_No = $1
       RETURNING
         Experiment_No AS "Experiment_No",
         Name AS "Name",
         Status AS "Status",
         TO_CHAR(Date, 'YYYY-MM-DD') AS "Date",
         Results AS "Results",
         Lab_No AS "Lab_No",
         Project_Id AS "Project_Id"`,
      [experiment.Experiment_No],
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
