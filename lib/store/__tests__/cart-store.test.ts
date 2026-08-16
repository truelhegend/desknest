import { renderHook, act } from "@testing-library/react";
import { useCartStore } from "@/lib/store/cart-store";

beforeEach(() => {
  useCartStore.setState({ items: [] });
});

describe("useCartStore", () => {
  const mockItem = {
    id: "prod-1",
    slug: "test-product",
    name: "Test Product",
    image: "/images/product-1.jfif",
    price: 3200,
    color: "Pink",
  };

  it("adds an item to the cart", () => {
    const { addItem } = useCartStore.getState();
    act(() => addItem(mockItem));

    const { items } = useCartStore.getState();
    expect(items).toHaveLength(1);
    expect(items[0].name).toBe("Test Product");
    expect(items[0].quantity).toBe(1);
  });

  it("increments quantity for existing items", () => {
    const { addItem } = useCartStore.getState();
    act(() => addItem(mockItem));
    act(() => addItem(mockItem));

    const { items } = useCartStore.getState();
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(2);
  });

  it("removes an item", () => {
    const { addItem } = useCartStore.getState();
    act(() => addItem(mockItem));

    const { removeItem } = useCartStore.getState();
    act(() => removeItem("prod-1", "Pink"));

    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it("calculates subtotal", () => {
    const { addItem } = useCartStore.getState();
    act(() => addItem(mockItem, 2));

    expect(useCartStore.getState().subtotal()).toBe(6400);
  });

  it("calculates item count", () => {
    const { addItem } = useCartStore.getState();
    act(() => addItem(mockItem, 3));

    expect(useCartStore.getState().itemCount()).toBe(3);
  });

  it("clears the cart", () => {
    const { addItem, clearCart } = useCartStore.getState();
    act(() => addItem(mockItem));
    act(() => clearCart());

    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it("handles different colors as separate items", () => {
    const { addItem } = useCartStore.getState();
    act(() => addItem(mockItem));
    act(() => addItem({ ...mockItem, color: "Black" }));

    expect(useCartStore.getState().items).toHaveLength(2);
  });
});
