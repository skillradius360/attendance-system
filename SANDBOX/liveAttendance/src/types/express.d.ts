import "express-serve-static-core";

declare module  "express-serve-static-core"{
  namespace Express {
    interface Request {
      uid: string;
      cache: unknown;
      credentials: unknown;
      destination: string;

    }
  }
}

export {};
