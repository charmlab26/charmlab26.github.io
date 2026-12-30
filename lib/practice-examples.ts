import raw from "@/data/practice-examples.json";
import type { PracticeExample, PracticeGroup } from "./types";

type PracticeData = {
  version: number;
  totalGroups: number;
  totalExamples: number;
  groups: PracticeGroup[];
};

const data = raw as PracticeData;

const byKey = new Map<string, PracticeGroup>(data.groups.map((g) => [g.key, g]));

export const PRACTICE_TOTAL_EXAMPLES = data.totalExamples;

export function practiceForDay(day: number): PracticeExample[] {
  return byKey.get(`day-${day}`)?.examples ?? [];
}

export function practiceForDatingSession(sessionId: number): PracticeExample[] {
  return byKey.get(`dating-${sessionId}`)?.examples ?? [];
}
