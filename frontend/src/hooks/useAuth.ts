import { useContext } from "react";
import { AuthContext } from "../contexts/useAuth";

export const useAuth = () => {
  return useContext(AuthContext);
};