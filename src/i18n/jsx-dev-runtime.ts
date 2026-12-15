import * as R from "react/jsx-dev-runtime";
import { fix } from "./jsx-runtime.ts";
type Props = Record<string, unknown>;
export const Fragment = R.Fragment;
export const jsxDEV = (type: unknown, props: Props, key: string | undefined, isStatic: boolean, source?: unknown, self?: unknown) =>
  R.jsxDEV(type as never, fix(type, props), key, isStatic, source as never, self);
