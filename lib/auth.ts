import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { APIError, getOAuthState } from "better-auth/api";

const client = new MongoClient(process.env.MONGODB_URI!);

const db = client.db(process.env.MONGODB_DB_NAME);

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,

  database: mongodbAdapter(db, {
    client,
  }),

account: {
  accountLinking: {
    enabled: true,
    trustedProviders: ["google"],
    requireLocalEmailVerified: false,
  },
},

  // Email and password authentication
  emailAndPassword: {
    enabled: true,
  },

  // Google authentication
  socialProviders: {
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID!,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    disableImplicitSignUp: true,
  },
},

  // User database hooks
  databaseHooks: {
    user: {
      create: {
        before: async (data, ctx) => {
          // Only process Google OAuth registration
          if (!ctx || ctx.path !== "/callback/:id") {
            return;
          }

          const additionalData = await getOAuthState<{
            role?: string;
            businessName?: string;
          }>();

          const role = additionalData?.role;

          if (role !== "customer" && role !== "vendor") {
            throw new APIError("BAD_REQUEST", {
              message: "Invalid account type.",
            });
          }

          const businessName = additionalData?.businessName?.trim();

          if (role === "vendor" && !businessName) {
            throw new APIError("BAD_REQUEST", {
              message: "Business name is required for vendor registration.",
            });
          }

          return {
            data: {
              ...data,
              role,
              ...(role === "vendor" ? { businessName } : {}),
            },
          };
        },
      },

      // Prevent users from changing their roles
      update: {
        before: async (data) => {
          if (data.role !== undefined) {
            throw new APIError("BAD_REQUEST", {
              message: "You cannot change your account role.",
            });
          }

          return { data };
        },
      },
    },
  },

  // Additional user fields
  user: {
    additionalFields: {
      role: {
        type: ["customer", "vendor"],
        required: false,
        defaultValue: "customer",
      },

      businessName: {
        type: "string",
        required: false,
      },

      subscriptionPlan: {
        type: ["free", "premium"],
        required: false,
        defaultValue: "free",
        input: false,
      },

      subscriptionExpiresAt: {
        type: "date",
        required: false,
        input: false,
      },

      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },

  // JWT configuration
  plugins: [
    jwt({
      jwt: {
        definePayload: ({ user }) => ({
          id: user.id,
          role: user.role,
        }),
      },
    }),
  ],
});