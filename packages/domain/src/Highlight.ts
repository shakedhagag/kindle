import { Schema } from "effect";
import { Book } from "./Book.ts";
import { endNotBeforeStart, positionRangeFields } from "./positionRange.ts";

export const HighlightColor = Schema.Literals(["yellow", "blue", "pink", "orange"]);
export type HighlightColor = typeof HighlightColor.Type;

export class Highlight extends Schema.Class<Highlight>("Highlight")(
  Schema.Struct({
    ...positionRangeFields,
    book: Book,
    text: Schema.NullOr(Schema.String),
    // Clippings carry no color, so a Highlight from an Import has none.
    color: Schema.NullOr(HighlightColor),
  }).check(endNotBeforeStart),
) {}
