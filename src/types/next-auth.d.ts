import NextAuth, { DefaultSession, DefaultUser } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      username?: string | null;
      isOnboarded?: boolean;
      provider?: string;
    } & DefaultSession["user"];
  }

  interface User extends DefaultUser {
    username?: string | null;
    isOnboarded?: boolean;
    provider?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    username?: string | null;
    isOnboarded?: boolean;
    provider?: string;
  }
}
