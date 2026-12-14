import {
  parseExamMarkdown as parseExamCore,
  parseRoadmapMarkdown as parseRoadmapCore,
  parseSessionMarkdown as parseSessionCore,
} from '../../scripts/markdown-parser-core.mjs';
import type { DailySession, Exam, RoadmapWeek } from '../types/curriculum';

export function parseSessionMarkdown(markdown: string, filePath: string): DailySession {
  return parseSessionCore(markdown, filePath) as DailySession;
}

export function parseExamMarkdown(markdown: string, filePath: string): Exam {
  return parseExamCore(markdown, filePath) as Exam;
}

export function parseRoadmapMarkdown(markdown: string, filePath: string): RoadmapWeek[] {
  return parseRoadmapCore(markdown, filePath) as RoadmapWeek[];
}
