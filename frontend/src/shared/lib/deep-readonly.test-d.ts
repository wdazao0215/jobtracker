import { describe, expectTypeOf, it } from 'vitest';
import type { DeepReadonly } from './deep-readonly.type';

describe('DeepReadonly', () => {
  it('leaves primitives untouched', () => {
    expectTypeOf<DeepReadonly<string>>().toEqualTypeOf<string>();
    expectTypeOf<DeepReadonly<number>>().toEqualTypeOf<number>();
    expectTypeOf<DeepReadonly<null>>().toEqualTypeOf<null>();
  });

  it('makes nested object properties readonly', () => {
    type Input = { a: { b: { c: string } } };

    expectTypeOf<DeepReadonly<Input>>().toEqualTypeOf<{
      readonly a: { readonly b: { readonly c: string } };
    }>();
  });

  it('turns arrays into readonly arrays of readonly items', () => {
    type Input = { items: { id: number }[] };

    expectTypeOf<DeepReadonly<Input>>().toEqualTypeOf<{
      readonly items: readonly { readonly id: number }[];
    }>();
  });

  it('preserves tuple shape instead of widening to an array', () => {
    expectTypeOf<DeepReadonly<[string, { a: number }]>>().toEqualTypeOf<
      readonly [string, { readonly a: number }]
    >();
  });

  it('maps Map and Set to their readonly counterparts', () => {
    expectTypeOf<DeepReadonly<Map<string, { a: number }>>>().toExtend<
      ReadonlyMap<string, { readonly a: number }>
    >();

    expectTypeOf<DeepReadonly<Set<{ a: number }>>>().toExtend<
      ReadonlySet<{ readonly a: number }>
    >();
  });

  it('keeps functions callable instead of mapping over them', () => {
    type Fn = (value: string) => number;

    expectTypeOf<DeepReadonly<Fn>>().toEqualTypeOf<Fn>();
  });

  it('rejects writes at compile time', () => {
    const job: DeepReadonly<{ title: string; tags: string[] }> = {
      title: 'Roof repair',
      tags: ['urgent'],
    };

    // @ts-expect-error readonly property cannot be reassigned
    job.title = 'other';

    // @ts-expect-error readonly array has no push
    job.tags.push('x');
  });
});
