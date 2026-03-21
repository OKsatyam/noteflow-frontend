import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import CredentialsProvider from "next-auth/providers/credentials";

const API_URL = process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || "http://localhost:5000";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  cookies: {
    sessionToken: {
      name: `next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: true,
      },
    },
  },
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
        console.log("=== AUTHORIZE CALLED ===");
        console.log("Email:", credentials?.email);
        if (!credentials?.email || !credentials?.password) return null;
        try {
          const response = await fetch(`${API_URL}/api/v1/users/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: credentials.email,
              password: credentials.password,
            }),
          });
          const data = await response.json();
          console.log("Login API response:", JSON.stringify(data));
          const user = data.data;
          if (user) {
            console.log("User found:", JSON.stringify({
              id: user._id,
              username: user.username,
              isOnboarded: user.isOnboarded,
              provider: user.provider
            }));
            return {
              id: user._id,
              name: user.name,
              email: user.email,
              username: user.username,
              isOnboarded: user.isOnboarded,
              provider: user.provider,
            };
          }
          console.log("No user found — returning null");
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
      if (account?.provider === "credentials") return true;

      try {
        const payload = {
          name: user.name || profile?.name || "",
          username: user.email?.split("@")[0],
          email: user.email,
          image: user.image || (profile as any)?.picture || (profile as any)?.avatar_url || "",
          provider: account?.provider,
        };

        const res = await fetch(`${API_URL}/api/v1/users`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();

        if (data.success && data.data) {
          const dbUser = data.data as Record<string, unknown>;
          (user as any).username = dbUser.username as string;
          (user as any).isOnboarded = dbUser.isOnboarded as boolean;
          (user as any).provider = dbUser.provider as string;
          return true;
        }
        return false;
      } catch (error) {
        console.error(`OAuth login error (${account?.provider}):`, error);
        return false;
      }
    },
    async jwt({ token, user, account }) {
      console.log("=== JWT CALLBACK ===");
      console.log("User received:", JSON.stringify(user));
      console.log("Token before:", JSON.stringify(token));
      if (user) {
        token.id = user.id;
        token.username = (user as any).username;
        token.isOnboarded = (user as any).isOnboarded;
        token.provider = account?.provider ?? (user as any).provider;
        console.log("isOnboarded set to:", token.isOnboarded);
        console.log("typeof isOnboarded:", typeof token.isOnboarded);
      }
      console.log("Token after:", JSON.stringify(token));
      return token;
    },
    async session({ session, token }) {
      console.log("=== SESSION CALLBACK ===");
      console.log("Token received:", JSON.stringify(token));
      console.log("isOnboarded in token:", token.isOnboarded);
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).username = token.username;
        (session.user as any).isOnboarded = token.isOnboarded;
        (session.user as any).provider = token.provider;
        console.log("Session user isOnboarded set to:", (session.user as any).isOnboarded);
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
});