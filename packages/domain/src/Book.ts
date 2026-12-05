import { Schema } from "effect";
import { ASIN } from "./brands.ts";

const punctuationRegex = /[^\p{L}\p{N}\s]/gu;

export class Book extends Schema.Class<Book>("Book")({
  asin: Schema.NullOr(ASIN),
  title: Schema.NonEmptyString,
  authors: Schema.Array(Schema.String),
}) {
  normalizedTitle(): string {
    return this.title.toLowerCase().replace(punctuationRegex, "").replace(/\s+/g, " ").trim();
  }

  normalizedAuthors(): ReadonlyArray<string> {
    return this.authors.map((author) =>
      author
        .toLowerCase()
        .split(",")
        .map((part) => part.trim())
        .reverse()
        .join(" ")
        .replace(punctuationRegex, "")
        .replace(/\s+/g, " ")
        .trim(),
    );
  }

  // One string that is the same for the same Book however its title and authors were written.
  normalizedKey(): string {
    return [this.normalizedTitle(), ...this.normalizedAuthors()].join("|");
  }

  // A Book is identified by its ASIN; a clippings-only Book (no ASIN) by its title and authors.
  isSameBookAs(other: Book): boolean {
    if (this.asin !== null || other.asin !== null) return this.asin === other.asin;
    return this.normalizedKey() === other.normalizedKey();
  }
}
