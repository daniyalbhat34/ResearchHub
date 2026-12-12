import { pool } from "../db";

export async function getUserByEmail(email: string) {
  const result = await pool.query(
    `SELECT User_Id, Name, Is_Active, Google_Sub, Platform_Role FROM APP_USER WHERE LOWER(Email) = LOWER($1)`,
    [email],
  );

  return result.rows[0];
}

export async function linkGoogleAccount(userId: number, googleSub: string) {
  const result = await pool.query(
    `UPDATE APP_USER
     SET Google_Sub = $1
     WHERE User_Id = $2
       AND Is_Active = TRUE
       AND (Google_Sub IS NULL OR Google_Sub = $1)
     RETURNING User_Id`,
    [googleSub, userId],
  );

  return result.rows.length === 1;
}
