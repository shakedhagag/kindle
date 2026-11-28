import { Schema } from "effect";

export const ASIN = Schema.NonEmptyString.pipe(Schema.brand("ASIN"));
export type ASIN = typeof ASIN.Type;

const NonNegativeInt = Schema.Int.check(Schema.isGreaterThanOrEqualTo(0));

export const Position = NonNegativeInt.pipe(Schema.brand("Position"));
export type Position = typeof Position.Type;

export const Location = NonNegativeInt.pipe(Schema.brand("Location"));
export type Location = typeof Location.Type;
