import { useStory } from "../agent/useStory.ts";
import { inbox } from "./inbox.ts";
import { useReview } from "./useReview.ts";

/** The open proposals in Roda for whoever is looking now. */
export function useInbox() {
  const { viewer, review, proposal } = useReview();
  const { story } = useStory();
  return inbox(viewer, proposal.name, review, story);
}
