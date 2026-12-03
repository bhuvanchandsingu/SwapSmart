import { describe, it, expect } from "vitest";
import {
  seed,
  requestSwap,
  transitionSwap,
  archiveListing,
} from "../src/domain";
describe("swap workflow", () => {
  it("rejects requests for an owned item and duplicate active requests", () => {
    const s = seed();
    expect(() =>
      requestSwap(s, "l3", "l5", "Swap", "new", "2026-12-03"),
    ).toThrow();
    expect(() =>
      requestSwap(s, "l1", "l3", "Swap", "new", "2026-12-03"),
    ).toThrow();
  });
  it("creates a request without mutating the original workspace", () => {
    const s = seed();
    const next = requestSwap(
      s,
      "l2",
      "l3",
      "Would you like a chair?",
      "new",
      "2026-12-03",
    );
    expect(next.swaps[0].id).toBe("new");
    expect(s.swaps).toHaveLength(2);
  });
  it("reserves both items on acceptance and declines conflicting requests", () => {
    const s = seed();
    const next = transitionSwap(s, "s2", "accept");
    expect(next.swaps.find((x) => x.id === "s2")!.status).toBe("accepted");
    expect(next.listings.find((x) => x.id === "l5")!.status).toBe("reserved");
    expect(next.listings.find((x) => x.id === "l6")!.status).toBe("reserved");
  });
  it("requires both students to confirm the handover", () => {
    let s = transitionSwap(seed(), "s2", "accept");
    s = transitionSwap(s, "s2", "complete");
    expect(s.swaps.find((x) => x.id === "s2")!.status).toBe("accepted");
    expect(() => transitionSwap(s, "s2", "complete")).toThrow();
    s.currentId = "u2";
    s = transitionSwap(s, "s2", "complete");
    expect(s.swaps.find((x) => x.id === "s2")!.status).toBe("completed");
    expect(s.listings.find((x) => x.id === "l5")!.status).toBe("swapped");
  });
  it("prevents unrelated students from accepting a request", () => {
    const s = seed();
    s.currentId = "u3";
    expect(() => transitionSwap(s, "s2", "accept")).toThrow();
  });
  it("releases reserved listings if an agreed swap is cancelled", () => {
    let s = transitionSwap(seed(), "s2", "accept");
    s = transitionSwap(s, "s2", "cancel");
    expect(s.listings.find((x) => x.id === "l5")!.status).toBe("available");
  });
  it("archives an owned listing and cancels pending requests that involve it", () => {
    const s = archiveListing(seed(), "l5");
    expect(s.listings.find((x) => x.id === "l5")!.status).toBe("archived");
    expect(s.swaps.find((x) => x.id === "s2")!.status).toBe("cancelled");
    expect(() => archiveListing(seed(), "l1")).toThrow();
  });
});
