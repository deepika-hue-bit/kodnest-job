/**
 * Shipped status: derived from build steps, test checklist, and proof links.
 * Do not bypass checklist logic. Reuse existing helpers.
 */

import { isTestChecklistComplete } from "./testChecklistStorage";
import { isBuildStepsComplete } from "./buildStepsStorage";
import { getFinalSubmissionState, areAllLinksValid } from "./finalSubmissionStorage";

export function isShippedStatus(): boolean {
  if (!isTestChecklistComplete()) return false;
  if (!isBuildStepsComplete()) return false;
  const submission = getFinalSubmissionState();
  if (!areAllLinksValid(submission)) return false;
  return true;
}
