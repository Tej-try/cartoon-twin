import { describe, it, expect } from "vitest";
import { summaryText, newSessionId } from "./sessionUtils";
describe("sessionUtils", () => {
  it("summary text", () => expect(summaryText("Doraemon", 61)).toContain("Doraemon"));
  it("session ids are unique", () => expect(newSessionId()).not.toBe(newSessionId()));
});
