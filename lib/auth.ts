import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { APIError } from "better-auth/api";

const client = new MongoClient(process.env.MONGODB_URI!);

const db = client.db(process.env.MONGODB_DB_NAME);

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,

  database: mongodbAdapter(db, {
    client,
  }),

  emailAndPassword: {
    enabled: true,
  },
  databaseHooks: {
  user: {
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