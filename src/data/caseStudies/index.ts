import { CASE_STUDY_TRACKS, CaseStudyTrackMeta, EngineeringCaseStudy } from './types';
import { TRACK_01_CASES } from './track01';
import { TRACK_02_CASES } from './track02';
import { TRACK_03_CASES } from './track03';
import { TRACK_04_CASES } from './track04';
import { TRACK_05_CASES } from './track05';
import { TRACK_06_CASES } from './track06';
import { TRACK_07_CASES } from './track07';
import { TRACK_08_CASES } from './track08';
import { TRACK_09_CASES } from './track09';
import { TRACK_10_CASES } from './track10';

export type { CaseStudyTrackMeta, EngineeringCaseStudy };
export { CASE_STUDY_TRACKS };

export const ALL_CASE_STUDIES: EngineeringCaseStudy[] = [
  ...TRACK_01_CASES,
  ...TRACK_02_CASES,
  ...TRACK_03_CASES,
  ...TRACK_04_CASES,
  ...TRACK_05_CASES,
  ...TRACK_06_CASES,
  ...TRACK_07_CASES,
  ...TRACK_08_CASES,
  ...TRACK_09_CASES,
  ...TRACK_10_CASES,
];

const BY_ID = new Map<string, EngineeringCaseStudy>(
  ALL_CASE_STUDIES.map((c) => [c.id, c])
);

const BY_TRACK = new Map<string, EngineeringCaseStudy[]>();
for (const c of ALL_CASE_STUDIES) {
  const list = BY_TRACK.get(c.trackId);
  if (list) list.push(c);
  else BY_TRACK.set(c.trackId, [c]);
}

export function getCaseStudyById(id: string): EngineeringCaseStudy | undefined {
  return BY_ID.get(id);
}

export function getCaseStudiesByTrack(trackId: string): EngineeringCaseStudy[] {
  return BY_TRACK.get(trackId) ?? [];
}
