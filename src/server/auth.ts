import GoogleProvider from "next-auth/providers/google";
import NextAuth from "next-auth";

import { getUserByEmail, linkGoogleAccount } from "./queries/users";
import { acceptInvitation } from "./queries/invitations";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.Client_ID,
      clientSecret: process.env.Client_Secret,
    }),
  ],

  pages: {
    signIn: "/login",
  },

  callbacks: {
    async signIn({ account, profile }) {
      if (account?.provider !== "google") {
        return false;
      }

      if (
        profile?.email_verified !== true ||
        typeof profile.email !== "string" ||
        typeof profile.sub !== "string"
      ) {
        return false;
      }

      const email = profile.email.trim().toLowerCase();
      const domain = email.split("@")[1];

      if (domain !== "ucr.edu" && domain !== "email.ucr.edu") {
        return false;
      }

      try {
        const user = await getUserByEmail(email);

        // Existing users must have an active account.
        if (user) {
          if (!user.is_active) {
            return false;
          }

          return await linkGoogleAccount(user.user_id, profile.sub);
        }

        // New users must have a valid invitation.
        const name = typeof profile.name === "string" ? profile.name : email;

        return await acceptInvitation(email, profile.sub, name);
      } catch (error) {
        console.error("Could not verify account access:", error);
        return false;
      }
    },
  },
});
