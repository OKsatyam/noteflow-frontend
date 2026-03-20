import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import CredentialsProvider from "next-auth/providers/credentials";
import api from "./api"; // Reusing the axios instance pointed at localhost:5000

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_ID || "",
      clientSecret: process.env.GITHUB_SECRET || "",
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        try {
          const response = await api.post("/api/v1/users/login", {
            email: credentials.email,
            password: credentials.password,
          });
          const user = response.data.data;
          if (user) {
            return {
              id: user._id,
              name: user.name,
              email: user.email,
              username: user.username,
              isOnboarded: user.isOnboarded,
              provider: user.provider,
            };
          }
          return null;
        } catch (error) {
          console.error("Credentials login error:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      // If logging in via Credentials, backend check already happened in authorize
      if (account?.provider === "credentials") return true;

      // Handle OAuth (Google/GitHub) upsert
      try {
        const payload = {
          name: user.name || profile?.name || "",
          username: user.email?.split("@")[0], // Default username from email
          email: user.email,
          image: user.image || profile?.picture || profile?.avatar_url || "",
          provider: account?.provider,
        };

        const res = await api.post("/api/v1/users", payload);

        if (res.data.success && res.data.data) {
          // Attach DB fields to the user token for jwt callback later
          const dbUser = res.data.data as Record<string, unknown>;
          user.username = dbUser.username as string;
          user.isOnboarded = dbUser.isOnboarded as boolean;
          user.provider = dbUser.provider as string;
          return true;
        }
        return false;
      } catch (error) {
        console.error(`OAuth login error (${account?.provider}):`, error);
        return false;
      }
    },
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
        token.username = (user as any).username;
        token.isOnboarded = (user as any).isOnboarded;
        token.provider = account?.provider ?? (user as any).provider;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).username = token.username;
        (session.user as any).isOnboarded = token.isOnboarded;
        (session.user as any).provider = token.provider;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
    newUser: "/onboarding",
  },
});
