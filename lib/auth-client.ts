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
  required: false,
},
        subscriptionPlan: {
  type: "string",
  required: false,
},
subscriptionExpiresAt: {
  type: "date",
  required: false,
},
isBlocked: {
  type: "boolean",
  required: false,
},
      },
    }),
  ],
});

export const { signIn, signUp, signOut, useSession } = authClient;