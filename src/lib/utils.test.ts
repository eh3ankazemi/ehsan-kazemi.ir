import { describe, expect, test } from "bun:test"

import {
  calculateDuration,
  diceCoefficient,
  formatDuration,
  getFilterOptions,
  getInitials,
  getReadingTime,
  normalizeTechName,
  paginateItems,
  sortWorkItems,
} from "./utils"
import type { WorkItemProps } from "./types"

describe("duration helpers", () => {
  test("formats a project that starts and ends in the same month", () => {
    expect(formatDuration("2026-07", "2026-07").en).toBe("Jul 2026")
  })

  test("formats ranges inside one year and across years", () => {
    expect(formatDuration("2024-01", "2024-05").en).toBe("Jan – May 2024")
    expect(formatDuration("2023-11", "2025-02").en).toBe("Nov 2023 – Feb 2025")
  })

  test("formats ongoing roles in both languages", () => {
    const result = formatDuration("2024-01", "Present")
    expect(result.en).toBe("Jan 2024 – Present")
    expect(result.fa).toContain("اکنون")
  })

  test("localizes compact durations", () => {
    expect(calculateDuration("2024-01", "2026-04")).toBe("2 yrs 3 mos")
    expect(calculateDuration("2024-01", "2026-04", "fa")).toContain("سال")
  })

  test("never returns a negative duration when the dates are swapped", () => {
    expect(calculateDuration("2026-04", "2024-01")).toBe("1 mo")
  })

  test("returns an empty string for unparseable dates", () => {
    expect(calculateDuration("not a date", "2024-01")).toBe("")
  })
})

describe("diceCoefficient", () => {
  test("is symmetric and bounded when bigrams repeat", () => {
    const forward = diceCoefficient("aaa", "aa")
    const reverse = diceCoefficient("aa", "aaa")

    expect(forward).toBeCloseTo(2 / 3)
    expect(reverse).toBeCloseTo(forward)
    expect(forward).toBeGreaterThanOrEqual(0)
    expect(forward).toBeLessThanOrEqual(1)
  })
})

describe("getFilterOptions", () => {
  test("counts and alphabetizes values across the full collection", () => {
    const items = [{ values: ["React", "Next.js"] }, { values: ["React"] }]

    expect(getFilterOptions(items, item => item.values)).toEqual([
      { name: "Next.js", count: 1 },
      { name: "React", count: 2 },
    ])
  })
})

describe("normalizeTechName", () => {
  test("turns dotted and spaced names into slugs", () => {
    expect(normalizeTechName("Next.js")).toBe("next-js")
    expect(normalizeTechName("  Node JS ")).toBe("node-js")
  })

  test("keeps C, C++ and C# distinct", () => {
    expect(normalizeTechName("C")).toBe("c")
    expect(normalizeTechName("C++")).toBe("cpp")
    expect(normalizeTechName("C#")).toBe("csharp")
  })
})

describe("paginateItems", () => {
  const items = [1, 2, 3, 4, 5]

  test("returns the requested page and the page count", () => {
    expect(paginateItems(items, 2, 2)).toEqual({ items: [3, 4], totalPages: 3 })
  })

  test("clamps invalid pages and page sizes", () => {
    expect(paginateItems(items, 0, 2).items).toEqual([1, 2])
    expect(paginateItems(items, Number.NaN, 2).items).toEqual([1, 2])
    expect(paginateItems(items, 1, 0).items).toEqual([1])
  })
})

describe("sortWorkItems", () => {
  const make = (company: string, start: string, end: string): WorkItemProps => ({
    fa: false,
    slug: company.toLowerCase(),
    company,
    title: "Engineer",
    start,
    end,
    description: "",
    locations: [],
  })

  test("puts ongoing roles first, then the most recently ended", () => {
    const sorted = sortWorkItems(
      [
        make("Old", "2018-01", "2019-01"),
        make("Now", "2024-01", "Present"),
        make("Mid", "2020-01", "2022-06"),
      ],
      "newest"
    )
    expect(sorted.map(item => item.company)).toEqual(["Now", "Mid", "Old"])
  })

  test("sorts by start date for 'oldest'", () => {
    const sorted = sortWorkItems(
      [make("B", "2022-01", "2023-01"), make("A", "2019-01", "2020-01")],
      "oldest"
    )
    expect(sorted.map(item => item.company)).toEqual(["A", "B"])
  })
})

describe("small helpers", () => {
  test("getInitials ignores extra whitespace", () => {
    expect(getInitials("John  Doe")).toBe("JD")
  })

  test("getReadingTime is at least one minute", () => {
    expect(getReadingTime("")).toBe(1)
    expect(getReadingTime("word ".repeat(150))).toBe(2)
  })
})
