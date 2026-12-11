import { pool } from "../db";

export async function getPublications() {
  const publications = await pool.query(`
    SELECT
      p.Publication_No AS "Publication_No",
      p.Year           AS "Year",
      p.Title          AS "Title",
      p.Url            AS "Url",
      p.Project_Id     AS "Project_Id",
      pr.Title         AS "Project_Title",
      l.Lab_No         AS "Lab_No",
      l.Name           AS "Lab_Name",
      l.Department     AS "Lab_Department",
      l.Location       AS "Lab_Location",
      COALESCE(
        STRING_AGG(DISTINCT r.Name, ', ' ORDER BY r.Name),
        ''
      ) AS "Authors"
    FROM PUBLICATION p
      LEFT JOIN PROJECT pr    ON p.Project_Id      = pr.Project_Id
      LEFT JOIN LAB l         ON pr.Lab_No         = l.Lab_No
      LEFT JOIN AUTHORS a     ON p.Publication_No  = a.Publication_No
      LEFT JOIN RESEARCHER r  ON a.Id              = r.Id
    GROUP BY
      p.Publication_No, p.Year, p.Title, p.Url, p.Project_Id,
      pr.Title, l.Lab_No, l.Name, l.Department, l.Location
    ORDER BY p.Publication_No ASC`);
  return publications.rows;
}

export async function createPublication(newPublication: {
  Publication_No: number;
  Year: number;
  Title: string;
  Url: string;
  Project_Id: number;
}) {
  const insertPublication = await pool.query(
    `INSERT INTO PUBLICATION (Publication_No, Year, Title, Url, Project_Id)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING
       Publication_No AS "Publication_No",
       Year           AS "Year",
       Title          AS "Title",
       Url            AS "Url",
       Project_Id     AS "Project_Id"`,
    [
      newPublication.Publication_No,
      newPublication.Year,
      newPublication.Title,
      newPublication.Url,
      newPublication.Project_Id,
    ],
  );

  return getPublicationById(
    insertPublication.rows[0].Publication_No,
  );
}

export async function updatePublication(targetPublication: {
  Publication_No: number;
  Year: number;
  Title: string;
  Url: string;
  Project_Id: number;
}) {
  const updatePublications = await pool.query(
    `UPDATE PUBLICATION
     SET Year = $2, Title = $3, Url = $4, Project_Id = $5
     WHERE Publication_No = $1
     RETURNING
       Publication_No AS "Publication_No",
       Year           AS "Year",
       Title          AS "Title",
       Url            AS "Url",
       Project_Id     AS "Project_Id"`,
    [
      targetPublication.Publication_No,
      targetPublication.Year,
      targetPublication.Title,
      targetPublication.Url,
      targetPublication.Project_Id,
    ],
  );

  if (updatePublications.rows.length === 0) {
  return undefined;
}

  return getPublicationById(
    updatePublications.rows[0].Publication_No,
  );
}

// Deletes the AUTHORS join rows for this publication, then the publication itself.
// Researcher rows are untouched — only their association with this publication is removed.
export async function deletePublication(publication: {
  Publication_No: number;
}) {
  const deletePublication = await pool.query(
    `WITH deleted_authors AS (
       DELETE FROM AUTHORS
       WHERE Publication_No = $1
     )
     DELETE FROM PUBLICATION
     WHERE Publication_No = $1
     RETURNING
       Publication_No AS "Publication_No",
       Year           AS "Year",
       Title          AS "Title",
       Url            AS "Url",
       Project_Id     AS "Project_Id"`,
    [publication.Publication_No],
  );

  return deletePublication.rows[0];
}

export async function getPublicationById(publicationNo: number) {
  const result = await pool.query(
    `SELECT
       P.Publication_No AS "Publication_No",
       P.Year AS "Year",
       P.Title AS "Title",
       P.Url AS "Url",
       P.Project_Id AS "Project_Id",
       PR.Title AS "Project_Title",
       L.Name AS "Lab_Name",
       COALESCE(
         (
           SELECT STRING_AGG(R.Name, ', ' ORDER BY R.Name)
           FROM AUTHORS A
           JOIN RESEARCHER R ON R.Id = A.Id
           WHERE A.Publication_No = P.Publication_No
         ),
         ''
       ) AS "Authors"
     FROM PUBLICATION P
     JOIN PROJECT PR ON PR.Project_Id = P.Project_Id
     JOIN LAB L ON L.Lab_No = PR.Lab_No
     WHERE P.Publication_No = $1`,
    [publicationNo],
  );

  return result.rows[0];
}