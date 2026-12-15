import { useSyncExternalStore } from "react";
import { emptyReview, seedProposal, type Proposal, type Review, type Viewer } from "./store.ts";

/** One shared store for the proposal, its review and who is looking, so every page and the sidebar agree.
 *  Persisted like everything else; Reset prototype clears it. */
const KEY = "gloo-prototype:";
const load = <T,>(k: string, init: T): T => { try { const s = localStorage.getItem(KEY + k); return s ? (JSON.parse(s) as T) : init; } catch { return init; } };
const save = (k: string, v: unknown) => { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch { /* private mode */ } };

type State = { proposal: Proposal | null; review: Review; viewer: Viewer };
let state: State = { proposal: load<Proposal | null>("proposal", null), review: { ...emptyReview(), ...load<Partial<Review>>("review", {}) }, viewer: load<Viewer>("viewer", "leandro") };
const subs = new Set<() => void>();
const SEED = seedProposal();

function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  (Object.keys(patch) as (keyof State)[]).forEach((k) => save(k, state[k]));
  subs.forEach((f) => f());
}

export function useReview() {
  const s = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state);
  const proposal = s.proposal ? { ...s.proposal, id: s.proposal.id ?? "mine" } : SEED;
  return {
    proposal, review: s.review, viewer: s.viewer, isSeed: !s.proposal,
    setReview: (r: Partial<Review>) => set({ review: { ...state.review, ...r } }),
    setViewer: (viewer: Viewer) => set({ viewer }),
    withdraw: () => set({ proposal: null, review: emptyReview() }),
  };
}

/** Canvas hands over a proposal. A new revision only resets approval if something renders differently. */
export function propose(p: Proposal) {
  const prev = state.proposal ?? SEED;
  const same = JSON.stringify(prev.draft.V) === JSON.stringify(p.draft.V);
  set({ proposal: p, review: same ? state.review : { ...emptyReview(), comments: state.review.comments } });
}
