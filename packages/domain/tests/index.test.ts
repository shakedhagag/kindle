import { DateTime, Schema } from "effect";
import { expect, test } from "vite-plus/test";
import { ASIN, Book, Highlight, Note, ProgressSnapshot } from "../src/index.ts";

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
