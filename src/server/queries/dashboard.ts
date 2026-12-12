import "server-only";
import { pool } from "../db";

export type DashboardStats = {
  Labs: number;
  Projects: number;
  Researchers: number;
  Running_Experiments: number;
  Available_Equipment: number;
  Publications: number;
};

export type DashboardProject = {
  Project_Id: number;
  Title: string;
  Start_Date: string;
  Lab_Name: string;
  Researcher_Count: number;
};

export type DashboardLab = {
  Lab_No: number;
  Name: string;
  Department: string;
  Project_Count: number;
  Equipment_Count: number;
};

export type ExperimentSummary = {
  Status: string;
  Count: number;
};

// Admins see all labs; members see their assigned labs.
const visibleRecords = `
  WITH visible_labs AS (
    SELECT L.*
    FROM LAB L
    WHERE $2::boolean
       OR EXISTS (
         SELECT 1
         FROM LAB_MEMBERSHIP M
         WHERE M.User_Id = $1
           AND M.Lab_No = L.Lab_No
       )
  ),
  visible_projects AS (
    SELECT P.*
    FROM PROJECT P
    JOIN visible_labs L ON L.Lab_No = P.Lab_No
  )
`;

export async function getDashboardData(userId: number, isAdmin: boolean) {
  const parameters = [userId, isAdmin];

  const [stats, projects, labs, experiments] = await Promise.all([
    pool.query<DashboardStats>(
      `${visibleRecords}
       SELECT
         (
           SELECT COUNT(*)::int
           FROM visible_labs
         ) AS "Labs",

         (
           SELECT COUNT(*)::int
           FROM visible_projects
         ) AS "Projects",

         (
           SELECT COUNT(*)::int
           FROM RESEARCHER R
           WHERE $2::boolean
              OR EXISTS (
                SELECT 1
                FROM WORKS_IN W
                JOIN visible_labs L ON L.Lab_No = W.Lab_No
                WHERE W.Id = R.Id
              )
         ) AS "Researchers",

         (
           SELECT COUNT(*)::int
           FROM EXPERIMENT E
           JOIN visible_projects P
             ON P.Project_Id = E.Project_Id
           JOIN visible_labs L ON L.Lab_No = E.Lab_No
           WHERE LOWER(E.Status) = 'running'
         ) AS "Running_Experiments",

         (
           SELECT COUNT(*)::int
           FROM EQUIPMENT E
           JOIN visible_labs L ON L.Lab_No = E.Lab_No
           WHERE LOWER(E.Status) = 'available'
         ) AS "Available_Equipment",

         (
           SELECT COUNT(*)::int
           FROM PUBLICATION P
           JOIN visible_projects PR
             ON PR.Project_Id = P.Project_Id
         ) AS "Publications"`,
      parameters,
    ),

    pool.query<DashboardProject>(
      `${visibleRecords}
       SELECT
         P.Project_Id AS "Project_Id",
         P.Title AS "Title",
         TO_CHAR(P.Start_Date, 'YYYY-MM-DD') AS "Start_Date",
         L.Name AS "Lab_Name",
         (
           SELECT COUNT(*)::int
           FROM WORK_ON W
           WHERE W.Project_Id = P.Project_Id
         ) AS "Researcher_Count"
       FROM visible_projects P
       JOIN visible_labs L ON L.Lab_No = P.Lab_No
       ORDER BY P.Start_Date DESC, P.Project_Id DESC
       LIMIT 5`,
      parameters,
    ),

    pool.query<DashboardLab>(
      `${visibleRecords}
       SELECT
         L.Lab_No AS "Lab_No",
         L.Name AS "Name",
         L.Department AS "Department",
         (
           SELECT COUNT(*)::int
           FROM visible_projects P
           WHERE P.Lab_No = L.Lab_No
         ) AS "Project_Count",
         (
           SELECT COUNT(*)::int
           FROM EQUIPMENT E
           WHERE E.Lab_No = L.Lab_No
         ) AS "Equipment_Count"
       FROM visible_labs L
       ORDER BY L.Name, L.Lab_No
       LIMIT 5`,
      parameters,
    ),

    pool.query<ExperimentSummary>(
      `${visibleRecords}
       SELECT
         E.Status AS "Status",
         COUNT(*)::int AS "Count"
       FROM EXPERIMENT E
       JOIN visible_projects P ON P.Project_Id = E.Project_Id
       JOIN visible_labs L ON L.Lab_No = E.Lab_No
       GROUP BY E.Status
       ORDER BY E.Status`,
      parameters,
    ),
  ]);

  return {
    stats: stats.rows[0],
    projects: projects.rows,
    labs: labs.rows,
    experiments: experiments.rows,
  };
}
