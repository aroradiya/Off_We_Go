import { createContext, useContext } from "react";

// A "context" is a box of data that any component can read without passing it down by hand.
// The box is created here. AuthContext.jsx fills it. Components read it with useAuth().
export const AuthContext = createContext(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}