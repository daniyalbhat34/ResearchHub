import { auth } from "../../../server/auth";
import { getUserByEmail } from "../../../server/queries/users";
import { createInvitation } from "../../../server/queries/invitations";
import { sendInvitationEmail } from "../../../server/email";

export async function POST(request: Request) {
  const appUrl = process.env.APP_URL;
  if (!appUrl || request.headers.get("origin") !== new URL(appUrl).origin) {
    return Response.json({ error: "Invalid origin." }, { status: 403 });
  }

  try {
    const session = await auth();

    if (!session?.user?.email) {
      return Response.json({ error: "Please sign in." }, { status: 401 });
    }

    const admin = await getUserByEmail(session.user.email);

    if (!admin?.is_active || admin.platform_role !== "admin") {
      return Response.json(
        { error: "Only admins can invite people." },
        { status: 403 },
      );
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "Invalid JSON." }, { status: 400 });
    }

    if (!body || typeof body !== "object") {
      return Response.json({ error: "Invalid invitation." }, { status: 400 });
    }

    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const { labNo, labRole } = body;

    if (
      email.length > 255 ||
      !/^[^\s@]+@(ucr\.edu|email\.ucr\.edu)$/.test(email)
    ) {
      return Response.json(
        { error: "Enter a valid UCR email." },
        { status: 400 },
      );
    }

    if (!Number.isInteger(labNo) || labNo < 1 || labNo > 2147483647) {
      return Response.json({ error: "Select a valid lab." }, { status: 400 });
    }

    if (labRole !== "professor" && labRole !== "student") {
      return Response.json(
        { error: "Select a valid lab role." },
        { status: 400 },
      );
    }

    const invitation = await createInvitation({
      email,
      labNo,
      labRole,
      invitedBy: admin.user_id,
    });

    try {
      await sendInvitationEmail(invitation.email);
    } catch (error) {
      console.error("Invitation email failed:", error);

      return Response.json(
        {
          invitation,
          emailSent: false,
          message: "Invitation saved, but the email could not be sent.",
        },
        { status: 201 },
      );
    }

    return Response.json(
      {
        invitation,
        emailSent: true,
        message: "Invitation created and email submitted for delivery.",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Could not create invitation:", error);

    const code =
      typeof error === "object" && error !== null && "code" in error
        ? error.code
        : undefined;

    if (code === "23505") {
      return Response.json(
        {
          error: "A pending invitation already exists for this email and lab.",
        },
        { status: 409 },
      );
    }

    if (code === "23503") {
      return Response.json(
        { error: "The selected lab no longer exists." },
        { status: 400 },
      );
    }

    return Response.json(
      { error: "Could not create invitation." },
      { status: 500 },
    );
  }
}
