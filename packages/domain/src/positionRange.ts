import { Schema } from "effect";
import { Position } from "./brands.ts";

export const endNotBeforeStart = Schema.makeFilter<{
  readonly start: number;
  readonly end: number;
}>((range) => {
  return range.end >= range.start
    ? undefined
    : { path: ["end"], issue: "End must not be before start" };
});

// The `start` and `end` Positions shared by Highlight, Note and ProgressSnapshot.
// Spread them into a Struct and add `.check(endNotBeforeStart)`.
export const positionRangeFields = { start: Position, end: Position };
