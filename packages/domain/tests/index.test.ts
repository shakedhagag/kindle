import { DateTime, Schema, Option } from "effect";
import { expect, test } from "vite-plus/test";
import {
  ASIN,
  Book,
  Highlight,
  finishedOn,
  Note,
  Position,
  positionToLocation,
  ProgressSnapshot,
} from "../src/index.ts";

const bookData = { asin: "B00X", title: "Some Title", authors: ["Some Author"] };
const otherBookData = { asin: "B00Y", title: "Other Title", authors: ["Other Author"] };
const highlightData = { book: bookData, start: 0, end: 10, text: "hi", color: "yellow" };
const noteData = { book: bookData, start: 0, end: 10, text: "my note", highlight: null };

test("a plain string does not type-check as an ASIN", () => {
  const takesAsin = (asin: ASIN) => asin;
  // @ts-expect-error a plain string must not pass as an ASIN
  takesAsin("B00X");
});

test("decoding a valid Book gives a Book", () => {
  expect(Schema.decodeUnknownSync(Book)(bookData)).toBeInstanceOf(Book);
});

test("decoding a Book with an empty ASIN fails and names the field", () => {
  expect(() => Schema.decodeUnknownSync(Book)({ ...bookData, asin: "" })).toThrow('["asin"]');
});

test("decoding a Highlight with missing text succeeds", () => {
  const highlight = Schema.decodeUnknownSync(Highlight)({ ...highlightData, text: null });
  expect(highlight).toBeInstanceOf(Highlight);
  expect(highlight.text).toBeNull();
});

test("decoding a Highlight with no color succeeds", () => {
  expect(Schema.decodeUnknownSync(Highlight)({ ...highlightData, color: null }).color).toBeNull();
});

test("decoding a Highlight whose end is before its start fails", () => {
  expect(() =>
    Schema.decodeUnknownSync(Highlight)({ ...highlightData, start: 10, end: 5 }),
  ).toThrow(/End must not be before start\s+at \["end"\]/);
});

test("decoding a Note linked to a Highlight of the same Book succeeds", () => {
  const note = Schema.decodeUnknownSync(Note)({ ...noteData, highlight: highlightData });
  expect(note.highlight).toBeInstanceOf(Highlight);
});

test("decoding a Note linked to a Highlight of another Book fails", () => {
  const highlight = { ...highlightData, book: otherBookData };
  expect(() => Schema.decodeUnknownSync(Note)({ ...noteData, highlight })).toThrow('["highlight"]');
});

test("decoding a valid Progress Snapshot gives a ProgressSnapshot", () => {
  const snapshot = Schema.decodeUnknownSync(ProgressSnapshot)({
    book: bookData,
    position: 5,
    start: 0,
    end: 10,
    takenAt: DateTime.nowUnsafe(),
  });
  expect(snapshot).toBeInstanceOf(ProgressSnapshot);
});

test("End equal start gives Option.none() for ProgressSnapshot", () => {
  const snapshot = Schema.decodeUnknownSync(ProgressSnapshot)({
    book: bookData,
    position: 10,
    start: 10,
    end: 10,
    takenAt: DateTime.nowUnsafe(),
  });
  expect(snapshot.progress()).toEqual(Option.none());
});

test("progress() returns the correct percentage for a ProgressSnapshot", () => {
  const snapshot = Schema.decodeUnknownSync(ProgressSnapshot)({
    book: bookData,
    position: 5,
    start: 0,
    end: 10,
    takenAt: DateTime.nowUnsafe(),
  });
  expect(snapshot.progress()).toEqual(Option.some(50));
});

test("progress() returns the correct percentage for a ProgressSnapshot with non-zero start", () => {
  const snapshot = Schema.decodeUnknownSync(ProgressSnapshot)({
    book: bookData,
    position: 15,
    start: 10,
    end: 20,
    takenAt: DateTime.nowUnsafe(),
  });
  expect(snapshot.progress()).toEqual(Option.some(50));
});

test("position is less than start gives Option.none() for ProgressSnapshot", () => {
  const snapshot = Schema.decodeUnknownSync(ProgressSnapshot)({
    book: bookData,
    position: 5,
    start: 10,
    end: 20,
    takenAt: DateTime.nowUnsafe(),
  });
  expect(snapshot.progress()).toEqual(Option.none());
});

test("position is greater than end gives Option.none() for ProgressSnapshot", () => {
  const snapshot = Schema.decodeUnknownSync(ProgressSnapshot)({
    book: bookData,
    position: 25,
    start: 10,
    end: 20,
    takenAt: DateTime.nowUnsafe(),
  });
  expect(snapshot.progress()).toEqual(Option.none());
});

test("positionToLocation converts a Position that divides evenly", () => {
  expect(positionToLocation(Position.make(300))).toBe(2);
});

test("positionToLocation rounds to the nearest Location, not down", () => {
  // 290 / 150 = 1.93: nearest is 2, rounding down would give 1.
  expect(positionToLocation(Position.make(290))).toBe(2);
});

// With start 0 and end 100, the position is the percentage.
const snapshotAt = (percent: number, takenAt: string) =>
  Schema.decodeUnknownSync(ProgressSnapshot)({
    book: bookData,
    position: percent,
    start: 0,
    end: 100,
    takenAt: DateTime.makeUnsafe(takenAt),
  });

test("Finished is dated by the first Snapshot at or above 90%", () => {
  const snapshots = [
    snapshotAt(40, "2026-01-01T00:00:00Z"),
    snapshotAt(91, "2026-01-02T00:00:00Z"),
    snapshotAt(95, "2026-01-03T00:00:00Z"),
  ];
  expect(finishedOn(snapshots)).toEqual(Option.some(DateTime.makeUnsafe("2026-01-02T00:00:00Z")));
});

test("Snapshots all below 90% give no Finished date", () => {
  const snapshots = [
    snapshotAt(40, "2026-01-01T00:00:00Z"),
    snapshotAt(89, "2026-01-02T00:00:00Z"),
  ];
  expect(finishedOn(snapshots)).toEqual(Option.none());
});

test("exactly 90% counts as Finished", () => {
  const snapshots = [snapshotAt(90, "2026-01-01T00:00:00Z")];
  expect(finishedOn(snapshots)).toEqual(Option.some(DateTime.makeUnsafe("2026-01-01T00:00:00Z")));
});

const hobbit = Schema.decodeUnknownSync(Book)({
  asin: null,
  title: "The Hobbit",
  authors: ["Tolkien, J.R.R."],
});
const hobbitWrittenDifferently = Schema.decodeUnknownSync(Book)({
  asin: null,
  title: "the hobbit ",
  authors: ["J.R.R. Tolkien"],
});

test("the same Book written two ways gives the same normalized key", () => {
  expect(hobbit.normalizedKey()).toBe("the hobbit|jrr tolkien");
  expect(hobbitWrittenDifferently.normalizedKey()).toBe(hobbit.normalizedKey());
});

test("clippings-only Books with the same normalized key are the same Book", () => {
  expect(hobbit.isSameBookAs(hobbitWrittenDifferently)).toBe(true);
});

test("clippings-only Books with different titles are not the same Book", () => {
  const other = Schema.decodeUnknownSync(Book)({
    asin: null,
    title: "The Silmarillion",
    authors: ["J.R.R. Tolkien"],
  });
  expect(hobbit.isSameBookAs(other)).toBe(false);
});

test("repeated spaces and punctuation inside a title do not change the key", () => {
  const a = Schema.decodeUnknownSync(Book)({
    asin: null,
    title: "The Hobbit: There and  Back Again",
    authors: [],
  });
  const b = Schema.decodeUnknownSync(Book)({
    asin: null,
    title: "the hobbit - there and back again",
    authors: [],
  });
  expect(a.normalizedKey()).toBe(b.normalizedKey());
});
