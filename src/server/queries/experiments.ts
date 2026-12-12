import { pool } from "../db";

export async function getExperiments() {
  const experiments = await pool.query(`
    SELECT
      exp.Experiment_No AS "Experiment_No",
      exp.Name          AS "Name",
      exp.Status        AS "Status",
      TO_CHAR(exp.Date, 'YYYY-MM-DD') AS "Date",
      exp.Results       AS "Results",
      exp.Lab_No        AS "Lab_No",
      exp.Project_Id    AS "Project_Id",
      l.Name            AS "Lab_Name",
      p.Title           AS "Project_Title"
    FROM EXPERIMENT exp
      LEFT JOIN LAB l     ON exp.Lab_No     = l.Lab_No
      LEFT JOIN PROJECT p ON exp.Project_Id = p.Project_Id
    ORDER BY exp.Experiment_No ASC`);
  return experiments.rows;
}

export async function createExperiment(newExperiment: {
  Experiment_No: number;
  Name: string;
  Status: string;
  Date: string;
  Results: string;
  Lab_No: number;
  Project_Id: number;
}) {
  const insert = await pool.query(
    `INSERT INTO EXPERIMENT (Experiment_No, Name, Status, Date, Results, Lab_No, Project_Id)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING
       Experiment_No AS "Experiment_No",
       Name          AS "Name",
       Status        AS "Status",
       TO_CHAR(Date, 'YYYY-MM-DD') AS "Date",
       Results       AS "Results",
       Lab_No        AS "Lab_No",
       Project_Id    AS "Project_Id"`,
    [
      newExperiment.Experiment_No,
      newExperiment.Name,
      newExperiment.Status,
      newExperiment.Date,
      newExperiment.Results,
      newExperiment.Lab_No,
      newExperiment.Project_Id,
    ],
  );
  return insert.rows[0];
}

export async function updateExperiment(target: {
  Experiment_No: number;
  Name: string;
  Status: string;
  Date: string;
  Results: string;
  Lab_No: number;
  Project_Id: number;
}) {
  const update = await pool.query(
    `UPDATE EXPERIMENT
     SET Name = $2, Status = $3, Date = $4, Results = $5, Lab_No = $6, Project_Id = $7
     WHERE Experiment_No = $1
     RETURNING
       Experiment_No AS "Experiment_No",
       Name          AS "Name",
       Status        AS "Status",
       TO_CHAR(Date, 'YYYY-MM-DD') AS "Date",
       Results       AS "Results",
       Lab_No        AS "Lab_No",
       Project_Id    AS "Project_Id"`,
    [
      target.Experiment_No,
      target.Name,
      target.Status,
      target.Date,
      target.Results,
      target.Lab_No,
      target.Project_Id,
    ],
  );
  return update.rows[0];
}

export async function deleteExperiment(experiment: { Experiment_No: number }) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    await client.query("DELETE FROM PERFORMS WHERE Experiment_No = $1", [
      experiment.Experiment_No,
    ]);
    await client.query("DELETE FROM REQUIRES WHERE Experiment_No = $1", [
      experiment.Experiment_No,
    ]);

    const result = await client.query(
      `DELETE FROM EXPERIMENT WHERE Experiment_No = $1
       RETURNING
         Experiment_No AS "Experiment_No",
         Name          AS "Name",
         Status        AS "Status",
         Date          AS "Date",
         Results       AS "Results",
         Lab_No        AS "Lab_No",
         Project_Id    AS "Project_Id"`,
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
