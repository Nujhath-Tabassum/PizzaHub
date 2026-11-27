import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";
import { inferAdditionalFields } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",

  plugins: [
    jwtClient(),
    inferAdditionalFields({
      user: {
        role: {
          type: "string",
        },
        businessName: {
          type: "string",
        },
        subscriptionPlan: {
          type: "string",
        },
        subscriptionExpiresAt: {
          type: "date",
        },
        isBlocked: {
          type: "boolean",
        },
      },
    }),
  ],
});

export const { signIn, signUp, signOut, useSession } = authClient;