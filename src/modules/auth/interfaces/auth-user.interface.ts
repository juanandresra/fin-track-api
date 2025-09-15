// src/types/global.d.ts
export {};

declare global {
  interface AuthUser {
    userId: string;
    email: string;
    roles: string[];
  }
}
