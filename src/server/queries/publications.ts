import { pool } from "../db";
import type { PoolClient } from "pg";

export type PublicationInput = {
  Publication_No: number;
  Year: number;
  Title: string;
  Url: string;
  Project_Id: number;
  Author_Ids: number[];
};

const publicationSelect = `
  SELECT
    P.Publication_No AS "Publication_No",
    P.Year AS "Year",
    P.Title AS "Title",
    P.Url AS "Url",
    P.Project_Id AS "Project_Id",
    PR.Title AS "Project_Title",
    L.Lab_No AS "Lab_No",
    L.Name AS "Lab_Name",
    COALESCE(
      STRING_AGG(R.Name, ', ' ORDER BY R.Id),
      ''
    ) AS "Authors",
    COALESCE(
      ARRAY_AGG(A.Id ORDER BY A.Id)
        FILTER (WHERE A.Id IS NOT NULL),
      ARRAY[]::int[]
    ) AS "Author_Ids"
  FROM PUBLICATION P
  JOIN PROJECT PR ON PR.Project_Id = P.Project_Id
  JOIN LAB L ON L.Lab_No = PR.Lab_No
  LEFT JOIN AUTHORS A ON A.Publication_No = P.Publication_No
  LEFT JOIN RESEARCHER R ON R.Id = A.Id
`;

const publicationGroup = `
  GROUP BY
    P.Publication_No,
    P.Year,
    P.Title,
    P.Url,
    P.Project_Id,
    PR.Title,
    L.Lab_No,
    L.Name
`;

export async function getPublications(userId: number, isAdmin: boolean) {
  const result = await pool.query(
    `${publicationSelect}
     WHERE $2::boolean
        OR EXISTS (
          SELECT 1
          FROM LAB_MEMBERSHIP M
          WHERE M.User_Id = $1
            AND M.Lab_No = PR.Lab_No
        )
     ${publicationGroup}
     ORDER BY P.Publication_No ASC`,
    [userId, isAdmin],
  );

  return result.rows;
}

// Used inside the save transaction.
async function readPublication(client: PoolClient, publicationNo: number) {
  const result = await client.query(
    `${publicationSelect}
     WHERE P.Publication_No = $1
     ${publicationGroup}`,
    [publicationNo],
  );

  return result.rows[0];
}

async function savePublication(
  publication: PublicationInput,
  updating: boolean,
) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const values = [
      publication.Publication_No,
      publication.Year,
      publication.Title,
      publication.Url,
      publication.Project_Id,
    ];

    if (updating) {
      const result = await client.query(
        `UPDATE PUBLICATION
         SET Year = $2,
             Title = $3,
             Url = $4,
             Project_Id = $5
         WHERE Publication_No = $1
         RETURNING Publication_No`,
        values,
      );

      if (result.rows.length === 0) {
        await client.query("ROLLBACK");
        return undefined;
      }

      // Replace the author's associations, not researcher records.
      await client.query("DELETE FROM AUTHORS WHERE Publication_No = $1", [
        publication.Publication_No,
      ]);
    } else {
      await client.query(
        `INSERT INTO PUBLICATION
           (Publication_No, Year, Title, Url, Project_Id)
         VALUES ($1, $2, $3, $4, $5)`,
        values,
      );
    }

    for (const authorId of publication.Author_Ids) {
      await client.query(
        `INSERT INTO AUTHORS (Publication_No, Id)
         VALUES ($1, $2)`,
        [publication.Publication_No, authorId],
      );
    }

    const saved = await readPublication(client, publication.Publication_No);

    await client.query("COMMIT");

    return saved;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function createPublication(publication: PublicationInput) {
  return savePublication(publication, false);
}

export async function updatePublication(publication: PublicationInput) {
  return savePublication(publication, true);
}

export async function deletePublication(publication: {
  Publication_No: number;
}) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const existing = await client.query(
      `SELECT Publication_No
       FROM PUBLICATION
       WHERE Publication_No = $1
       FOR UPDATE`,
      [publication.Publication_No],
    );

    if (existing.rows.length === 0) {
      await client.query("ROLLBACK");
      return undefined;
    }

    await client.query("DELETE FROM AUTHORS WHERE Publication_No = $1", [
      publication.Publication_No,
    ]);

    const result = await client.query(
      `DELETE FROM PUBLICATION
       WHERE Publication_No = $1
       RETURNING Publication_No AS "Publication_No"`,
      [publication.Publication_No],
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
