import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "./store";

// dispatch tipado
export const useAppDispatch = () => useDispatch<AppDispatch>();

// selector tipado (sem TypedUseSelectorHook)
export const useAppSelector = <TSelected>(selector: (state: RootState) => TSelected): TSelected =>
  useSelector(selector);
