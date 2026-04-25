import { PATTERN_MAP } from '@/constants/scoring';
import type { PatternId } from '@/constants/scoring';
import type { DetectedPattern } from './patterns';

/** Apply COG 5 scoring principles to produce final deduplicated pattern list */
export function applyPrinciples(detected: DetectedPattern[]): DetectedPattern[] {
  if (detected.length === 0) return [];

  // Step 1: Freedom to Choose — take highest-scoring version of conflicting patterns
  // (Already handled by the detector choosing the best decomposition upstream)

  // Step 2: Non-Repeat — deduplicate by id (some patterns can appear multiple times, e.g., pungOfTerminalsOrHonors)
  // We keep multiples intentionally for pungOfTerminalsOrHonors/flowerTile

  // Step 3: Exclusionary — if a higher-value pattern is present, suppress its excluded patterns
  const activeIds = new Set(detected.map(p => p.id));
  const suppressed = new Set<PatternId>();

  // Sort by fan descending so higher-value patterns suppress lower ones
  const sorted = [...detected].sort((a, b) => b.fan - a.fan);

  for (const pattern of sorted) {
    if (suppressed.has(pattern.id)) continue;
    const def = PATTERN_MAP[pattern.id];
    if (!def) continue;
    for (const excludedId of def.excludes) {
      suppressed.add(excludedId);
    }
  }

  // Step 4: Non-Identical — if the same pattern appears multiple times, only count once
  // EXCEPTION: pungOfTerminalsOrHonors and flowerTile may appear per instance
  const MULTI_ALLOWED = new Set<PatternId>(['pungOfTerminalsOrHonors', 'flowerTile', 'seatWind', 'roundWind', 'dragonPung']);

  const seenIds = new Set<PatternId>();
  const result: DetectedPattern[] = [];

  for (const pattern of sorted) {
    if (suppressed.has(pattern.id)) continue;
    if (!MULTI_ALLOWED.has(pattern.id) && seenIds.has(pattern.id)) continue;
    seenIds.add(pattern.id);
    result.push(pattern);
  }

  return result;
}
