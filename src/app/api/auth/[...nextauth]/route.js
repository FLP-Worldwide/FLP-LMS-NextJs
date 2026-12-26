import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import axios from "axios";
import { renewToken, runsOut } from "@/lib/renewToken";

const authOptions = {
  session: {
    strategy: "jwt",
    // Starts again with every visit
    maxAge: 30 * 24 * 60 * 60,
  },

  providers: [
    CredentialsProvider({
      name: "ERP Login",

      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        // Or a mobile number with the code sent to it on WhatsApp
        phone: { label: "Mobile number", type: "tel" },
        code: { label: "Code", type: "text" },
      },

      async authorize(credentials) {
        const { email, password, phone, code } = credentials || {};
        const withCode = Boolean(phone && code);

        if (!withCode && (!email || !password)) {
          return null;
        }

        try {
          // ⚠️ SERVER-SIDE AXIOS (NO interceptors, NO token)
          const res = await axios.post(
            `${process.env.NEXT_PUBLIC_API_BASE_URL}${withCode ? "/login/code/check" : "/login"}`,
            withCode ? { phone, code } : { email, password },
            {
              headers: {
                "Content-Type": "application/json",
              },
              timeout: 10000,
            }
          );

          const data = res.data?.data;

          if (!data?.access_token) {
            return null;
          }

          /**
           * Everything returned here becomes `user`
           * and is available in jwt() callback
           */
          return {
            id: data.role, // required by next-auth
            accessToken: data.access_token,
            role: data.role, // super_admin | school_admin | coaching_admin
            accountType: data.account_type, // school | coaching | null
            expiresIn: data.expires_in,
          };
        } catch (error) {
          console.error(
            "AUTH ERROR:",
            error?.response?.data || error.message
          );

          // Shown on the login page: wrong password, blocked account, too many attempts…
          throw new Error(
            error?.response?.data?.message || "The server could not be reached. Please try again."
          );
        }
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user, trigger, session }) {
      // Runs on first login and on every request
      if (user) {
        token.accessToken = user.accessToken;
        token.role = user.role;
        token.accountType = user.accountType;
      }

      // The page got a new token itself, after a password change.
      if (trigger === "update" && session?.accessToken) {
        token.accessToken = session.accessToken;
      }

      if (token.accessToken && runsOut(token.accessToken)) {
        const renewed = await renewToken(token.accessToken);

        if (renewed.ended) {
          delete token.accessToken;
        } else if (renewed.accessToken) {
          token.accessToken = renewed.accessToken;
        }
        token.renewalFailed = !renewed.ended && !renewed.accessToken;
      } else {
        token.renewalFailed = false;
      }

      return token;
    },

    async session({ session, token }) {
      // Expose values to client
      session.accessToken = token.accessToken;
      session.role = token.role;
      session.accountType = token.accountType;
      session.renewalFailed = token.renewalFailed;
      return session;
    },
  },

  pages: {
    signIn: "/", // public login page
  },

  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
