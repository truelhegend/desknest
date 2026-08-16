import { renderHook, act } from "@testing-library/react";
import { useWishlistStore } from "@/lib/store/wishlist-store";

beforeEach(() => {
  useWishlistStore.setState({ ids: [] });
});

describe("useWishlistStore", () => {
  it("toggles an id on", () => {
    const { toggle } = useWishlistStore.getState();
    act(() => toggle("prod-1"));

    expect(useWishlistStore.getState().ids).toContain("prod-1");
  });

  it("toggles an id off", () => {
    const { toggle } = useWishlistStore.getState();
    act(() => toggle("prod-1"));
    act(() => toggle("prod-1"));

    expect(useWishlistStore.getState().ids).not.toContain("prod-1");
  });

  it("checks if id is in wishlist", () => {
    const { toggle, has } = useWishlistStore.getState();
    act(() => toggle("prod-1"));

    expect(has("prod-1")).toBe(true);
    expect(has("prod-2")).toBe(false);
  });

  it("removes an id", () => {
    const { toggle, remove } = useWishlistStore.getState();
    act(() => toggle("prod-1"));
    act(() => remove("prod-1"));

    expect(useWishlistStore.getState().ids).toHaveLength(0);
  });

  it("clears all ids", () => {
    const { toggle, clear } = useWishlistStore.getState();
    act(() => toggle("prod-1"));
    act(() => toggle("prod-2"));
    act(() => clear());

    expect(useWishlistStore.getState().ids).toHaveLength(0);
  });
});
