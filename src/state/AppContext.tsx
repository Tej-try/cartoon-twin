import { createContext, useContext, useReducer, type Dispatch, type ReactNode } from "react";
import { reducer, initialState, type Action, type State } from "./machine";
const Ctx = createContext<{ state: State; dispatch: Dispatch<Action> } | null>(null);
export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(reducer, initialState);
  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>;
};
export const useApp = () => { const c = useContext(Ctx); if (!c) throw new Error("AppProvider missing"); return c; };
