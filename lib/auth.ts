import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { findFallbackUserByEmail } from "@/lib/fallback-users";

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        let user: any = null;

        // 1. Try Prisma DB first
        try {
          user = await prisma.user.findUnique({
            where: { email: credentials.email as string },
            include: { restaurantOwner: true },
          });
        } catch {
          // DB unreachable — use fallback store
          user = findFallbackUserByEmail(credentials.email as string);
        }

        // 2. If Prisma returned null (user not in DB, but might be in fallback)
        if (!user) {
          user = findFallbackUserByEmail(credentials.email as string);
        }

        if (!user || !user.passwordHash) return null;

        const isValid = await bcrypt.compare(
          credentials.password as string,
          user.passwordHash
        );
        if (!isValid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          restaurantOwnerId: user.restaurantOwner?.id,
        };
      },
    }),
  ],
  pages: {
    signIn: "/auth/signin",
    error: "/auth/signin",
  },
  callbacks: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async jwt({ token, user }: { token: any; user: any }) {
      if (user) {
        token.role = user.role;
        token.restaurantOwnerId = user.restaurantOwnerId;
      }
      return token;
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async session({ session, token }: { session: any; token: any }) {
      if (session.user) {
        session.user.role = token.role;
        session.user.restaurantOwnerId = token.restaurantOwnerId;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

// NextAuth v4 App Router: handler created in route.ts
// export const authOptions for getServerSession usage
