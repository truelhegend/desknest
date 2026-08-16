import { cn, formatPrice, formatDate, slugify, getInitials } from "@/lib/utils";

describe("cn", () => {
  it("merges class names", () => {
    const result = cn("text-red-500", "text-blue-500");
    expect(result).toBe("text-blue-500");
  });

  it("handles conditional classes", () => {
    const result = cn("base", false && "hidden", "extra");
    expect(result).toContain("base");
    expect(result).toContain("extra");
    expect(result).not.toContain("hidden");
  });
});

describe("formatPrice", () => {
  it("formats cents to dollars", () => {
    expect(formatPrice(3200)).toBe("$32");
  });

  it("formats cents with decimals", () => {
    expect(formatPrice(3250)).toBe("$32.5");
  });

  it("formats zero", () => {
    expect(formatPrice(0)).toBe("$0");
  });
});

describe("formatDate", () => {
  it("formats a date string", () => {
    const result = formatDate("2024-01-15");
    expect(result).toContain("Jan");
    expect(result).toContain("15");
    expect(result).toContain("2024");
  });

  it("formats a Date object", () => {
    const result = formatDate(new Date("2024-06-20"));
    expect(result).toContain("Jun");
    expect(result).toContain("20");
  });
});

describe("slugify", () => {
  it("converts to lowercase slug", () => {
    expect(slugify("Pink Chic")).toBe("pink-chic");
  });

  it("removes special characters", () => {
    expect(slugify("Hello World! @#$")).toBe("hello-world");
  });

  it("trims leading/trailing dashes", () => {
    expect(slugify("--Hello--")).toBe("hello");
  });
});

describe("getInitials", () => {
  it("returns first two initials", () => {
    expect(getInitials("Jane Doe")).toBe("JD");
  });

  it("handles single name", () => {
    expect(getInitials("Jane")).toBe("J");
  });

  it("returns U for null/undefined", () => {
    expect(getInitials(null)).toBe("U");
    expect(getInitials(undefined)).toBe("U");
  });
});
