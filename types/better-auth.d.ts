import "better-auth";

declare module "better-auth" {
  interface User {
    points: number;
  }

  interface Session {
    user: {
      points: number;
    };
  }
}