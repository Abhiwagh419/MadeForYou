import { describe, expect, it } from "vitest";
import { starterSkeleton } from "@madeforyou/schema";
import { createPage, getState, resetState, setAccount } from "../src/state/store";

describe("pages belong to one account", () => {
  it("hides them after sign out and from other accounts, and returns them to the owner", () => {
    resetState();
    createPage({ title: "Draft", content: starterSkeleton() });
    const ids = () => Object.keys(getState().pages).length;
    setAccount("u_a");
    expect(ids()).toBe(1);
    setAccount(null);
    expect(ids()).toBe(0);
    setAccount("u_b");
    expect(ids()).toBe(0);
    setAccount("u_a");
    expect(ids()).toBe(1);
    resetState();
  });
});
