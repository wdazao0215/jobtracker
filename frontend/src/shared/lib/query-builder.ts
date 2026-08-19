export type ComparisonOperator = 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'like';

const SQL_OPERATORS: Record<ComparisonOperator, string> = {
  eq: '=',
  neq: '<>',
  gt: '>',
  gte: '>=',
  lt: '<',
  lte: '<=',
  like: 'ILIKE',
};

type JoinColumns<Columns extends readonly string[]> = Columns extends readonly []
  ? '*'
  : Columns extends readonly [infer Only extends string]
    ? Only
    : Columns extends readonly [
          infer First extends string,
          ...infer Rest extends readonly string[],
        ]
      ? `${First}, ${JoinColumns<Rest>}`
      : string;

export type BuiltQuery<Columns extends readonly string[]> =
  `SELECT ${JoinColumns<Columns>} FROM ${string}`;

type AvailableColumns<
  T,
  Columns extends readonly (keyof T & string)[],
> = Columns extends readonly [] ? keyof T & string : Columns[number];

interface WhereClause {
  readonly field: string;
  readonly operator: ComparisonOperator;
}

interface OrderByClause {
  readonly field: string;
  readonly direction: 'asc' | 'desc';
}

export class QueryBuilder<
  T,
  Columns extends readonly (keyof T & string)[] = readonly [],
> {
  private constructor(
    private readonly table: string,
    private readonly columns: readonly string[],
    private readonly wheres: readonly WhereClause[],
    private readonly orders: readonly OrderByClause[],
    private readonly rowLimit: number | undefined,
    private readonly params: readonly unknown[],
  ) {}

  static from<T>(table: string): QueryBuilder<T, readonly []> {
    return new QueryBuilder<T, readonly []>(table, [], [], [], undefined, []);
  }

  select<const NextColumns extends readonly (keyof T & string)[]>(
    ...columns: NextColumns
  ): QueryBuilder<T, NextColumns> {
    return new QueryBuilder<T, NextColumns>(
      this.table,
      columns,
      this.wheres,
      this.orders,
      this.rowLimit,
      this.params,
    );
  }

  where<Field extends AvailableColumns<T, Columns>>(
    field: Field,
    operator: ComparisonOperator,
    value: T[Field],
  ): QueryBuilder<T, Columns> {
    return new QueryBuilder<T, Columns>(
      this.table,
      this.columns,
      [...this.wheres, { field, operator }],
      this.orders,
      this.rowLimit,
      [...this.params, value],
    );
  }

  orderBy(
    field: AvailableColumns<T, Columns>,
    direction: 'asc' | 'desc' = 'asc',
  ): QueryBuilder<T, Columns> {
    return new QueryBuilder<T, Columns>(
      this.table,
      this.columns,
      this.wheres,
      [...this.orders, { field, direction }],
      this.rowLimit,
      this.params,
    );
  }

  limit(rows: number): QueryBuilder<T, Columns> {
    return new QueryBuilder<T, Columns>(
      this.table,
      this.columns,
      this.wheres,
      this.orders,
      rows,
      this.params,
    );
  }

  build(): { query: BuiltQuery<Columns>; params: unknown[] } {
    const projection = this.columns.length === 0 ? '*' : this.columns.join(', ');

    let query = `SELECT ${projection} FROM ${this.table}`;

    if (this.wheres.length > 0) {
      const conditions = this.wheres.map(
        (clause, index) =>
          `${clause.field} ${SQL_OPERATORS[clause.operator]} $${index + 1}`,
      );

      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    if (this.orders.length > 0) {
      const ordering = this.orders.map(
        (clause) => `${clause.field} ${clause.direction.toUpperCase()}`,
      );

      query += ` ORDER BY ${ordering.join(', ')}`;
    }

    if (this.rowLimit !== undefined) {
      query += ` LIMIT ${this.rowLimit}`;
    }

    return { query: query as BuiltQuery<Columns>, params: [...this.params] };
  }
}
