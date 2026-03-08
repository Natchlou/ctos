import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import * as schema from "@/lib/auth-schema";
import { db } from "./db";


export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "sqlite", schema }),
  baseURL: "http://localhost:3000/",
  emailAndPassword: { enabled: true },
});
