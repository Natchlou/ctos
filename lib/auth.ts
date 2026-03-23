import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import * as schema from "@/lib/schema";
import { db } from "./db";


export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "sqlite", schema }),
  baseURL: "http://localhost:3000/",
  emailAndPassword: { enabled: true },
  user: {
    additionalFields: {
      points: {
        type: "number",
        defaultValue: 0,
      },
      money: {
        type: "number",
        defaultValue: 0,
      },
    },
  },

  session: {
    additionalFields: {
      points: {
        type: "number",
      },
      money: {
        type: "number",
      },
    },
  },
});
