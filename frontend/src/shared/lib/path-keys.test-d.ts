import { describe, expectTypeOf, it } from 'vitest';
import type { PathKeys } from './path-keys.type';

describe('PathKeys', () => {
  it('produces dot-notation paths to leaves', () => {
    type Input = { a: { b: string; c: { d: number } } };

    expectTypeOf<PathKeys<Input>>().toEqualTypeOf<'a.b' | 'a.c.d'>();
  });

  it('includes top-level primitives alongside nested paths', () => {
    type Input = { id: string; nested: { value: number } };

    expectTypeOf<PathKeys<Input>>().toEqualTypeOf<'id' | 'nested.value'>();
  });

  it('treats Date and arrays as leaves instead of descending into them', () => {
    type Input = { createdAt: Date; tags: string[] };

    expectTypeOf<PathKeys<Input>>().toEqualTypeOf<'createdAt' | 'tags'>();
  });

  it('terminates on self-referential shapes', () => {
    type Node = { value: string; child: Node };

    expectTypeOf<PathKeys<Node>>().toExtend<string>();
  });

  it('rejects paths that do not exist', () => {
    type Input = { a: { b: string } };

    const valid: PathKeys<Input> = 'a.b';
    expectTypeOf(valid).toEqualTypeOf<'a.b'>();

    // @ts-expect-error "a" is an object, not a leaf
    const intermediate: PathKeys<Input> = 'a';
    void intermediate;

    // @ts-expect-error no such path
    const missing: PathKeys<Input> = 'a.c';
    void missing;
  });
});
