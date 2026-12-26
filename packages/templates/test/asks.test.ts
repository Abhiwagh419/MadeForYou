import { describe, expect, it } from "vitest";
import { guidedQuestions } from "@madeforyou/schema";
import { templates } from "../src";

describe("questions fit the template", () => {
  it("every template asks who it is for in its occasion's own words", () => {
    const missing = templates.filter((t) => !t.content.blocks.some((b) => b.asks)).map((t) => t.meta.id);
    expect(missing).toEqual([]);
  });
  it("the guided steps use that wording", () => {
    const t = templates.find((x) => x.meta.id === "mothers-day-letter")!;
    expect(guidedQuestions(t.content).map((q) => q.prompt)).toContain("What do you call her at home?");
  });
});
