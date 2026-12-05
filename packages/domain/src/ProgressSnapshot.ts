import { Array as Arr, DateTime, Option, Schema } from "effect";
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
) {
  progress(): Option.Option<number> {
    if (this.end === this.start) return Option.none();
    if (this.position < this.start) return Option.none();
    if (this.position > this.end) return Option.none();
    return Option.some(((this.position - this.start) / (this.end - this.start)) * 100);
  }
}

export function finishedOn(
  snapshots: ReadonlyArray<ProgressSnapshot>,
): Option.Option<DateTime.Utc> {
  return Arr.findFirst(snapshots, (snapshot) =>
    Option.exists(snapshot.progress(), (p) => p >= 90),
  ).pipe(Option.map((snapshot) => snapshot.takenAt));
}
