import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import { PrismaAdapter } from "@auth/prisma-adapter";
import db from "@/lib/db";
import { encryptToken } from "@/lib/crypto/encryption";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(db),
  providers: [
    GitHub({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      authorization: {
        params: {
          scope: "read:user user:email",
        },
      },
      profile(profile) {
        return {
          id: String(profile.id),
          githubId: profile.id,
          githubLogin: profile.login,
          name: profile.name ?? profile.login,
          email: profile.email,
          avatarUrl: profile.avatar_url,
          image: profile.avatar_url,
        };
      },
    }),
  ],
  callbacks: {
    async session({ session, user }) {
      if (session.user && user) {
        session.user.id = user.id;
        // @ts-expect-error adding custom properties
        session.user.githubLogin = user.githubLogin;
        // @ts-expect-error adding custom properties
        session.user.githubId = user.githubId;
      }
      return session;
    },
    async signIn({ account, user }) {
      if (account?.access_token && user.id) {
        try {
          const enc = encryptToken(account.access_token);
          await db.user.update({
            where: { id: user.id },
            data: {
              encryptedToken: enc.encrypted,
              tokenIv: `${enc.iv}:${enc.tag}`,
            },
          });
        } catch (e) {
          console.warn("Failed to encrypt/store user access token at rest:", e);
        }
      }
      return true;
    },
  },
  pages: {
    signIn: "/login",
  },
});
