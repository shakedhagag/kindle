import { Schema } from "effect";
import { Book } from "./Book.ts";
import { Highlight } from "./Highlight.ts";
import { endNotBeforeStart, positionRangeFields } from "./positionRange.ts";

export class Note extends Schema.Class<Note>("Note")(
  Schema.Struct({
    ...positionRangeFields,
    book: Book,
    text: Schema.String,
    highlight: Schema.NullOr(Highlight),
  }).check(
    endNotBeforeStart,
    Schema.makeFilter((note) => {
      return note.highlight === null || note.highlight.book.isSameBookAs(note.book)
        ? undefined
        : { path: ["highlight"], issue: "Highlight must belong to the Note's Book" };
    }),
  ),
) {}
