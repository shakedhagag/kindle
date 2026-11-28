import { Schema } from "effect";
import { Book } from "./Book.ts";
import { Position } from "./brands.ts";
import { endNotBeforeStart, positionRangeFields } from "./positionRange.ts";

export class ProgressSnapshot extends Schema.Class<ProgressSnapshot>("ProgressSnapshot")(
  Schema.Struct({
    ...positionRangeFields,
    book: Book,
    position: Position,
    takenAt: Schema.DateTimeUtc,
  }).check(endNotBeforeStart),
) {}
