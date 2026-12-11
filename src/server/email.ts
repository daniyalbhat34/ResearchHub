import "server-only";
import { Resend } from "resend";

export async function sendInvitationEmail(email: string) {
  const resend = new Resend(process.env.RESEND_API_KEY);

  const appUrl = process.env.APP_URL;

  if (!appUrl) {
    throw new Error("APP_URL is missing.");
  }

  const { data, error } = await resend.emails.send({
    from: "ResearchHub <onboarding@resend.dev>",
    to: email,
    subject: "You’re invited to ResearchHub",
    text: [
      "You have been invited to ResearchHub.",
      "",
      "Sign in using the UCR Google account that received this invitation.",
      "",
      `${appUrl}/login`,
      "",
      "Your invitation expires in seven days.",
    ].join("\n"),
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
