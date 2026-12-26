import { describe, expect, it } from 'vitest';
import { KNOWLEDGE_TOPICS } from '@/data/knowledge';

describe('Audio Engineering Knowledge Centre integrity', () => {
  it('contains all 19 required audio engineering topics with valid cross-references', () => {
    expect(KNOWLEDGE_TOPICS.length).toBe(19);
    const ids = new Set(KNOWLEDGE_TOPICS.map((t) => t.id));
    for (const topic of KNOWLEDGE_TOPICS) {
      expect(topic.simpleExplanation.length).toBeGreaterThan(0);
      expect(topic.keyPoints.length).toBeGreaterThanOrEqual(3);
      expect(topic.commonMistakes.length).toBeGreaterThan(0);
      for (const rel of topic.relatedTopics) {
        expect(ids.has(rel), `Broken related topic "${rel}" on "${topic.id}"`).toBe(true);
      }
    }
  });
});
