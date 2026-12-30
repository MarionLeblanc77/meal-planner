import { createContext } from "react";

export const AuthContext = createContext<{
  user: string | null;
  loginAction: (data: { email: string; password: string }, isRememberMe: boolean) => Promise<void>;
  registerAction: (data: { email: string; password: string }, isRememberMe: boolean) => Promise<void>;
  logOut: () => void;
  checkUserAction: () => Promise<void>;
}>({ user: "", loginAction: async () => {}, registerAction: async () => {}, logOut: () => {}, checkUserAction: async () => {} });