import GoogleProvider from "next-auth/providers/google";
import NextAuth from "next-auth";
import { getUserByEmail, linkGoogleAccount } from "./queries/users";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.Client_ID,
      clientSecret: process.env.Client_Secret,
    }),
  ],
  callbacks: {
    async signIn({ account, profile }) {
      if (account?.provider !== "google") {
        return false;
      }

      if (
        profile?.email_verified !== true ||
        typeof profile.email !== "string"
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
        if (!user || !user.is_active) {
          return false;
        }
        if (typeof profile.sub !== "string") {
          return false;
        }

        return await linkGoogleAccount(user.user_id, profile.sub);
      } catch (error) {
        console.error("Could not verify account access:", error);
        return false;
      }
    },
  },
});
