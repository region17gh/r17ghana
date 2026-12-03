import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";

function seconds(value: string) {
  const parts = value.split(":").map(Number);
  const [hours = 0, minutes = 0, seconds = 0] = parts;
  return hours * 3600 + minutes * 60 + seconds;
}

describe("Boston recording excerpt captions", () => {
  const durations: Record<string, number> = {
    "boston-ambassador-region17": 23,
    "boston-ambassador-remittances": 87.8,
    "boston-ambassador-partnerships": 45.72,
    "boston-gipa-presentation": 851,
  };
  for (const [id, duration] of Object.entries(durations)) {
    it(`keeps ${id} captions within its extracted recording`, () => {
      const captions = readFileSync(`public/captions/${id}.vtt`, "utf8");
      const cues = [...captions.matchAll(/(\d{2}:\d{2}:\d{2}\.\d{3}) --> (\d{2}:\d{2}:\d{2}\.\d{3})/g)];
      expect(cues.length).toBeGreaterThan(0);
      let previousEnd = 0;
      for (const cue of cues) {
        const start = seconds(cue[1] ?? "");
        const end = seconds(cue[2] ?? "");
        expect(start).toBeGreaterThanOrEqual(previousEnd);
        expect(end).toBeGreaterThan(start);
        expect(end).toBeLessThanOrEqual(duration);
        previousEnd = end;
      }
    });
  }
});