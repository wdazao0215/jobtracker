import type { Primitive } from './primitive.type';

type Leaf =
  | Primitive
  | Date
  | readonly unknown[]
  | ReadonlyMap<unknown, unknown>
  | ReadonlySet<unknown>
  | ((...args: never[]) => unknown);

type Prev = [never, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export type PathKeys<T, Depth extends number = 9> = [Depth] extends [never]
  ? never
  : T extends Leaf
    ? never
    : {
        [K in keyof T & string]: T[K] extends Leaf
          ? K
          : `${K}.${PathKeys<T[K], Prev[Depth]>}`;
      }[keyof T & string];
