import { describe, expect, it } from 'vitest';
import { QueryBuilder } from './query-builder';

interface Job {
  id: string;
  title: string;
  status: 'Draft' | 'Completed';
  photoCount: number;
}

describe('QueryBuilder', () => {
  it('builds a SELECT * query when nothing is projected', () => {
    const { query, params } = QueryBuilder.from<Job>('jobs').build();

    expect(query).toBe('SELECT * FROM jobs');
    expect(params).toEqual([]);
  });

  it('builds the full chain', () => {
    const { query, params } = QueryBuilder.from<Job>('jobs')
      .select('id', 'title', 'status')
      .where('status', 'eq', 'Completed')
      .orderBy('title', 'asc')
      .limit(10)
      .build();

    expect(query).toBe(
      'SELECT id, title, status FROM jobs WHERE status = $1 ORDER BY title ASC LIMIT 10',
    );
    expect(params).toEqual(['Completed']);
  });

  it('numbers placeholders in order across multiple conditions', () => {
    const { query, params } = QueryBuilder.from<Job>('jobs')
      .where('status', 'eq', 'Draft')
      .where('photoCount', 'gte', 3)
      .build();

    expect(query).toBe(
      'SELECT * FROM jobs WHERE status = $1 AND photoCount >= $2',
    );
    expect(params).toEqual(['Draft', 3]);
  });

  it('maps operators to SQL', () => {
    const { query } = QueryBuilder.from<Job>('jobs')
      .where('title', 'like', '%roof%')
      .build();

    expect(query).toContain('title ILIKE $1');
  });

  it('does not mutate the previous builder', () => {
    const base = QueryBuilder.from<Job>('jobs');
    const filtered = base.where('status', 'eq', 'Draft');

    expect(base.build().params).toEqual([]);
    expect(filtered.build().params).toEqual(['Draft']);
  });
});
