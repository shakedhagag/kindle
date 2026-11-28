import { Schema } from "effect";
import { ASIN } from "./brands.ts";

export class Book extends Schema.Class<Book>("Book")({
  asin: Schema.NullOr(ASIN),
  title: Schema.NonEmptyString,
  authors: Schema.Array(Schema.String),
}) {
  // A Book is identified by its ASIN; a clippings-only Book (no ASIN) by its title and authors.
  isSameBookAs(other: Book): boolean {
    if (this.asin !== null || other.asin !== null) return this.asin === other.asin;
    return this.title === other.title && this.authors.join("\n") === other.authors.join("\n");
  }
}
