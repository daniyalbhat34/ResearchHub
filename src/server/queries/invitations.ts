import { pool } from "../db";

type NewInvitation = {
  email: string;
  labNo: number;
  labRole: "professor" | "student";
  invitedBy: number;
};

export async function createInvitation(invitation: NewInvitation) {
  const result = await pool.query(
    `INSERT INTO INVITATION (Email, Lab_No, Lab_Role, Invited_By) VALUES ($1, $2, $3, $4) 
        RETURNING Invitation_Id, Email, Expires_At`,
    [
      invitation.email.trim().toLowerCase(),
      invitation.labNo,
      invitation.labRole,
      invitation.invitedBy,
    ],
  );

  return result.rows[0];
}

export async function acceptInvitation(
  email: string,
  googleSub: string,
  name: string,
): Promise<boolean> {
  const client = await pool.connect();
  const normalizedEmail = email.trim().toLowerCase();

  try {
    await client.query("BEGIN");

    // Prevent simultaneous first logins for the same email.
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [
      normalizedEmail,
    ]);

    // Recheck in case another request already created the user.
    const existing = await client.query(
      `SELECT User_Id, Is_Active, Google_Sub
       FROM APP_USER
       WHERE LOWER(Email) = $1
       FOR UPDATE`,
      [normalizedEmail],
    );

    if (existing.rows.length > 0) {
      const user = existing.rows[0];

      const allowed = user.is_active === true && user.google_sub === googleSub;

      await client.query("COMMIT");
      return allowed;
    }

    // Lock one valid invitation until this transaction finishes.
    const invitations = await client.query(
      `SELECT Invitation_Id, Lab_No, Lab_Role
       FROM INVITATION
       WHERE LOWER(Email) = $1
         AND Expires_At > clock_timestamp()
         AND Accepted_At IS NULL
         AND Revoked_At IS NULL
       ORDER BY Created_At ASC
       LIMIT 1
       FOR UPDATE`,
      [normalizedEmail],
    );

    if (invitations.rows.length === 0) {
      await client.query("ROLLBACK");
      return false;
    }

    const invitation = invitations.rows[0];

    const users = await client.query(
      `INSERT INTO APP_USER
         (Email, Name, Google_Sub, Platform_Role)
       VALUES ($1, $2, $3, 'member')
       RETURNING User_Id`,
      [normalizedEmail, name.trim() || normalizedEmail, googleSub],
    );

    const userId = users.rows[0].user_id;

    await client.query(
      `INSERT INTO LAB_MEMBERSHIP
         (User_Id, Lab_No, Lab_Role)
       VALUES ($1, $2, $3)`,
      [userId, invitation.lab_no, invitation.lab_role],
    );

    const accepted = await client.query(
      `UPDATE INVITATION
       SET Accepted_At = clock_timestamp(),
           Accepted_By = $1
       WHERE Invitation_Id = $2
         AND Expires_At > clock_timestamp()
         AND Accepted_At IS NULL
         AND Revoked_At IS NULL
       RETURNING Invitation_Id`,
      [userId, invitation.invitation_id],
    );

    if (accepted.rows.length !== 1) {
      await client.query("ROLLBACK");
      return false;
    }

    await client.query("COMMIT");
    return true;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
