import { Schema } from "effect";

export const ASIN = Schema.NonEmptyString.pipe(Schema.brand("ASIN"));
export type ASIN = typeof ASIN.Type;

const NonNegativeInt = Schema.Int.check(Schema.isGreaterThanOrEqualTo(0));

export const Position = NonNegativeInt.pipe(Schema.brand("Position"));
export type Position = typeof Position.Type;

export const Location = NonNegativeInt.pipe(Schema.brand("Location"));
export type Location = typeof Location.Type;

const POSITIONS_PER_LOCATION = 150;

export function positionToLocation(readersPosition: Position): Location {
  return Location.make(Math.round(readersPosition / POSITIONS_PER_LOCATION));
}
