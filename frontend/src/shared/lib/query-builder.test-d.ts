import { describe, expectTypeOf, it } from 'vitest';
import { QueryBuilder, type BuiltQuery } from './query-builder';

interface Job {
  id: string;
  title: string;
  status: 'Draft' | 'Completed';
  photoCount: number;
}

describe('QueryBuilder types', () => {
  it('encodes the projection in the query string type', () => {
    const { query } = QueryBuilder.from<Job>('jobs')
      .select('id', 'title')
      .build();

    expectTypeOf(query).toEqualTypeOf<`SELECT id, title FROM ${string}`>();
  });

  it('falls back to SELECT * when no projection is given', () => {
    const { query } = QueryBuilder.from<Job>('jobs').build();

    expectTypeOf(query).toEqualTypeOf<`SELECT * FROM ${string}`>();
  });

  it('types params as unknown[]', () => {
    const { params } = QueryBuilder.from<Job>('jobs')
      .where('status', 'eq', 'Completed')
      .build();

    expectTypeOf(params).toEqualTypeOf<unknown[]>();
  });

  it('narrows where() to the selected columns', () => {
    const builder = QueryBuilder.from<Job>('jobs').select('id', 'title');

    builder.where('title', 'like', 'roof');

    // @ts-expect-error 'status' was not selected
    builder.where('status', 'eq', 'Draft');
  });

  it('narrows orderBy() to the selected columns', () => {
    const builder = QueryBuilder.from<Job>('jobs').select('id', 'title');

    builder.orderBy('title', 'asc');

    // @ts-expect-error 'photoCount' was not selected
    builder.orderBy('photoCount', 'desc');
  });

  it('validates the value against the field type', () => {
    const builder = QueryBuilder.from<Job>('jobs');

    builder.where('photoCount', 'gte', 3);
    builder.where('status', 'eq', 'Draft');

    // @ts-expect-error photoCount is a number
    builder.where('photoCount', 'eq', 'three');

    // @ts-expect-error 'Archived' is not a valid status
    builder.where('status', 'eq', 'Archived');
  });

  it('allows every column before select() is called', () => {
    const builder = QueryBuilder.from<Job>('jobs');

    builder.where('id', 'eq', 'x').where('photoCount', 'lt', 10);

    // @ts-expect-error no such column
    builder.where('missing', 'eq', 1);
  });

  it('exposes BuiltQuery for reuse', () => {
    expectTypeOf<BuiltQuery<readonly ['id']>>().toEqualTypeOf<
      `SELECT id FROM ${string}`
    >();
  });
});
