import PostgrestRequest from "../request/PostgrestRequest";
import { Authorization, BackendType } from "../request/Types";
import FilterBuilder, { FilterBuilderParam } from "./FilterBuilder";

/**
 * Parameter structure used for query builder operations
 */

interface QueryBuilderParam {
	/** Column name for the parameter */
	column: string;
	/** Operator for the condition (e.g. eq, gt, lt) */
	operator: string;
	/** Value for the condition */
	value: unknown;
}

/**
 * Options for executing queries
 */
interface ExecuteOptions {
	/** Type of count to return: exact, planned, or estimated */
	count?: "exact" | "planned" | "estimated";
	/** Whether to execute a HEAD request instead of GET */
	head?: boolean;
	/** What to return after mutations: minimal or representation */
	returning?: "minimal" | "representation";
	/** Column to handle conflict on when upserting */
	onConflict?: string;
}

/**
 * Response structure for all query operations
 */
export interface ExecuteResponse<T> {
	/** Whether the request was successful */
	success: boolean;
	/** Response data if successful */
	data: T | undefined;
	/** Error message if failed */
	error: string | undefined;
	/** Count of affected/returned rows when requested */
	count: number | undefined;
	/** HTTP status code */
	status: number;
	/** HTTP status message */
	statusMessage: string;
}

/**
 * Enum for tracking which pagination method is being used
 */
enum PaginationMethod {
	None,
	LimitOffset,
	Range,
}

/**
 * Types for controlling valid operation chains
 */

// Base type for the builder without pagination methods
type QueryBuilderWithoutPagination<T extends BackendType> = Omit<QueryBuilder<T>, "limit" | "offset" | "range"> & {
	limit(count: number): QueryBuilderWithLimitOffset<T>;
	offset(count: number): QueryBuilderWithLimitOffset<T>;
	range(from: number, to: number): QueryBuilderWithRange<T>;
};

// Type when limit or offset has been called
type QueryBuilderWithLimitOffset<T extends BackendType> = Omit<QueryBuilder<T>, "range"> & {
	limit(count: number): QueryBuilderWithLimitOffset<T>;
	offset(count: number): QueryBuilderWithLimitOffset<T>;
};

// Type when range has been called
type QueryBuilderWithRange<T extends BackendType> = Omit<QueryBuilder<T>, "limit" | "offset"> & {
	range(from: number, to: number): QueryBuilderWithRange<T>;
};

/**
 * Type for a query builder that can perform select operations
 */
export type SelectQueryBuilder<T extends BackendType> = QueryBuilderWithoutPagination<T> & {
	execute<T = unknown>(options?: ExecuteOptions): ExecuteResponse<T[]>;
	single<T = unknown>(): ExecuteResponse<T>;
	maybeSingle<T = unknown>(): ExecuteResponse<T>;
};

/**
 * Type for a query builder that can perform mutation operations
 */
export type MutationQueryBuilder<T extends BackendType> = QueryBuilderWithoutPagination<T> & {
	insert<T = unknown>(
		values: Record<string, unknown> | Record<string, unknown>[],
		options?: ExecuteOptions,
	): ExecuteResponse<T>;
	update<T = unknown>(values: Record<string, unknown>, options?: ExecuteOptions): ExecuteResponse<T>;
	delete<T = unknown>(options?: ExecuteOptions): ExecuteResponse<T>;
	upsert<T = unknown>(
		values: Record<string, unknown> | Record<string, unknown>[],
		options?: ExecuteOptions,
	): ExecuteResponse<T>;
};

/**
 * QueryBuilder provides a fluent interface for constructing SQL queries against a PostgreSQL database via PostgREST.
 * It supports both read operations (SELECT) and write operations (INSERT, UPDATE, DELETE, UPSERT).
 *
 * @template T The type of the backend
 *
 * The builder allows chaining filter conditions and finally executing an operation:
 *
 * ```typescript
 * // For reading data:
 * client.from('users').eq('id', 123).execute();
 *
 * // For writing data:
 * client.from('users').eq('id', 123).update({ name: 'New Name' });
 * client.from('users').eq('id', 123).delete();
 * ```
 */
export default class QueryBuilder<T extends BackendType>
	implements QueryBuilderWithoutPagination<T>, SelectQueryBuilder<T>, MutationQueryBuilder<T>
{
	/** Filter parameters for the query */
	private params: QueryBuilderParam[] = [];

	/** Columns to select, defaults to all columns (*) */
	private selectColumns: string = "*";

	/** Columns to order by */
	private orderColumns: string[] = [];

	/** Limit value for pagination */
	private limitValue?: number;

	/** Offset value for pagination */
	private offsetValue?: number;

	/** Range start index for range-based pagination */
	private rangeStart?: number;

	/** Range end index for range-based pagination */
	private rangeEnd?: number;

	/** Current pagination method being used */
	private paginationMethod: PaginationMethod = PaginationMethod.None;

	/** Request handler for making HTTP requests to PostgREST */
	private postgrestRequest: PostgrestRequest<T>;

	/**
	 * Creates a new QueryBuilder instance
	 * @param baseUrl Base URL for the PostgREST API
	 * @param backendType Backend type for the PostgREST API
	 * @param authorization Authorization object for the PostgREST API
	 * @param schema Database schema to query
	 * @param tableName Table name to query
	 */
	constructor(
		private baseUrl: string,
		private backendType: T,
		private authorization: Authorization<T>,
		private schema: string,
		private tableName: string,
	) {
		this.postgrestRequest = new PostgrestRequest<T>(this.baseUrl, this.backendType, this.authorization);
	}

	/**
	 * Specifies which columns to return
	 * @param columns Comma-separated column names or * for all columns
	 * @returns The QueryBuilder instance for chaining
	 */
	public select(columns: string = "*"): QueryBuilder<T> {
		this.selectColumns = columns;
		return this;
	}

	/**
	 * Specifies the ordering of returned rows
	 * @param column Column name to order by
	 * @param options Options for ordering: ascending (true/false) and nullsFirst (true/false)
	 * @returns The QueryBuilder instance for chaining
	 */
	public order(column: string, options?: { ascending?: boolean; nullsFirst?: boolean }): QueryBuilder<T> {
		const ascending = options?.ascending ?? true;
		const nullsFirst = options?.nullsFirst;

		let orderStr = `${column}.${ascending ? "asc" : "desc"}`;
		if (nullsFirst !== undefined) {
			orderStr += `.nulls${nullsFirst ? "first" : "last"}`;
		}

		this.orderColumns.push(orderStr);
		return this;
	}

	/**
	 * Sets a limit on the number of rows returned
	 * @param count Maximum number of rows to return
	 * @returns The QueryBuilder instance with limit/offset pagination methods
	 */
	public limit(count: number): QueryBuilderWithLimitOffset<T> {
		if (this.paginationMethod === PaginationMethod.Range) {
			error("Cannot use limit after range. Use either limit/offset or range.");
		}
		this.paginationMethod = PaginationMethod.LimitOffset;
		this.limitValue = count;
		return this as unknown as QueryBuilderWithLimitOffset<T>;
	}

	/**
	 * Sets the offset for returned rows
	 * @param count Number of rows to skip
	 * @returns The QueryBuilder instance with limit/offset pagination methods
	 */
	public offset(count: number): QueryBuilderWithLimitOffset<T> {
		if (this.paginationMethod === PaginationMethod.Range) {
			error("Cannot use offset after range. Use either limit/offset or range.");
		}
		this.paginationMethod = PaginationMethod.LimitOffset;
		this.offsetValue = count;
		return this as unknown as QueryBuilderWithLimitOffset<T>;
	}

	/**
	 * Sets a range of rows to return using range-based pagination
	 * @param from Starting index (inclusive)
	 * @param to Ending index (inclusive)
	 * @returns The QueryBuilder instance with range pagination methods
	 */
	public range(from: number, to: number): QueryBuilderWithRange<T> {
		if (this.paginationMethod === PaginationMethod.LimitOffset) {
			error("Cannot use range after limit or offset. Use either limit/offset or range.");
		}
		this.paginationMethod = PaginationMethod.Range;
		this.rangeStart = from;
		this.rangeEnd = to;
		return this as unknown as QueryBuilderWithRange<T>;
	}

	/**
	 * Adds an equality filter (column = value)
	 * @param column Column name to filter on
	 * @param value Value to compare against
	 * @returns The QueryBuilder instance for chaining
	 */
	public eq(column: string, value: unknown): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		filterBuilder.eq(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	/**
	 * Adds a greater than filter (column > value)
	 * @param column Column name to filter on
	 * @param value Value to compare against
	 * @returns The QueryBuilder instance for chaining
	 */
	public gt(column: string, value: unknown): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		filterBuilder.gt(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	/**
	 * Adds a greater than or equal filter (column >= value)
	 * @param column Column name to filter on
	 * @param value Value to compare against
	 * @returns The QueryBuilder instance for chaining
	 */
	public gte(column: string, value: unknown): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		filterBuilder.gte(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	/**
	 * Adds a less than filter (column < value)
	 * @param column Column name to filter on
	 * @param value Value to compare against
	 * @returns The QueryBuilder instance for chaining
	 */
	public lt(column: string, value: unknown): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		filterBuilder.lt(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	/**
	 * Adds a less than or equal filter (column <= value)
	 * @param column Column name to filter on
	 * @param value Value to compare against
	 * @returns The QueryBuilder instance for chaining
	 */
	public lte(column: string, value: unknown): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		filterBuilder.lte(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	/**
	 * Adds a not equal filter (column != value)
	 * @param column Column name to filter on
	 * @param value Value to compare against
	 * @returns The QueryBuilder instance for chaining
	 */
	public neq(column: string, value: unknown): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		filterBuilder.neq(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	/**
	 * Adds a LIKE filter (case-sensitive pattern matching)
	 * @param column Column name to filter on
	 * @param value Pattern to match against
	 * @returns The QueryBuilder instance for chaining
	 */
	public like(column: string, value: unknown): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		filterBuilder.like(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	/**
	 * Adds an ILIKE filter (case-insensitive pattern matching)
	 * @param column Column name to filter on
	 * @param value Pattern to match against
	 * @returns The QueryBuilder instance for chaining
	 */
	public ilike(column: string, value: unknown): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		filterBuilder.ilike(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	/**
	 * Performs an exact match on multiple columns simultaneously
	 * @param values Object with column names as keys and values to match
	 * @returns The QueryBuilder instance for chaining
	 */
	public match(values: Record<string, unknown>): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		filterBuilder.match(values);
		this.params.push(filterBuilder._get());

		return this;
	}

	/**
	 * Performs a case-insensitive match on multiple columns simultaneously
	 * @param values Object with column names as keys and values to match
	 * @returns The QueryBuilder instance for chaining
	 */
	public imatch(values: Record<string, unknown>): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		filterBuilder.imatch(values);
		this.params.push(filterBuilder._get());

		return this;
	}

	/**
	 * Adds an IN filter (column in values)
	 * @param column Column name to filter on
	 * @param value Array of values to check against
	 * @returns The QueryBuilder instance for chaining
	 */
	public in(column: string, value: unknown[]): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		filterBuilder.in(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	/**
	 * Adds an IS filter (for checking NULL, TRUE, FALSE)
	 * @param column Column name to filter on
	 * @param value Value to check (undefined for NULL, boolean for TRUE/FALSE)
	 * @returns The QueryBuilder instance for chaining
	 */
	public is(column: string, value: undefined | boolean): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		filterBuilder.is(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	/**
	 * @deprecated This method is rarely used. Consider using other comparison methods instead.
	 */
	public isdistinct(column: string, value: unknown): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		filterBuilder.isdistinct(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public fts(column: string, query: string, options?: { language?: string }): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		filterBuilder.fts(column, query, options);
		this.params.push(filterBuilder._get());

		return this;
	}

	public plfts(column: string, query: string, options?: { language?: string }): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		filterBuilder.plfts(column, query, options);
		this.params.push(filterBuilder._get());

		return this;
	}

	public phfts(column: string, query: string, options?: { language?: string }): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		filterBuilder.phfts(column, query, options);
		this.params.push(filterBuilder._get());

		return this;
	}

	public wfts(column: string, query: string, options?: { language?: string }): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		filterBuilder.wfts(column, query, options);
		this.params.push(filterBuilder._get());

		return this;
	}

	public cs(column: string, value: unknown[]): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		filterBuilder.cs(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public cd(column: string, value: unknown[]): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		filterBuilder.cd(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public ov(column: string, value: unknown[]): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		filterBuilder.ov(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public sl(column: string, value: unknown[]): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		filterBuilder.sl(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public sr(column: string, value: unknown[]): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		filterBuilder.sr(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public nxr(column: string, value: unknown[]): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		filterBuilder.nxr(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public nxl(column: string, value: unknown[]): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		filterBuilder.nxl(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public adj(column: string, value: unknown[]): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		filterBuilder.adj(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	/**
	 * Creates a NOT filter for complex conditions
	 * @param fn Function that defines a filter condition to negate
	 * @returns The QueryBuilder instance for chaining
	 */
	public not(fn: (f: FilterBuilder) => void): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		fn(filterBuilder);
		const param = filterBuilder._get();

		this.params.push({
			column: param.column,
			operator: `not.${param.operator}`,
			value: param.value,
		});

		return this;
	}

	/**
	 * Creates an OR filter combining multiple conditions
	 * @param fns Functions that define filter conditions to combine with OR
	 * @returns The QueryBuilder instance for chaining
	 */
	public or(...fns: ((f: FilterBuilder) => void)[]): QueryBuilder<T> {
		const children = fns.map((fn) => {
			const filterBuilder = new FilterBuilder();
			fn(filterBuilder);
			return filterBuilder._get();
		});

		this.params.push({
			column: "",
			operator: "or",
			value: children,
		});

		return this;
	}

	/**
	 * Checks if a column matches all values in an array (for array columns)
	 * @param column Column name to filter on
	 * @param value Array of values that must all be present
	 * @returns The QueryBuilder instance for chaining
	 */
	public inAll(column: string, value: unknown[]): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		filterBuilder.inAll(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	/**
	 * Checks if a column matches any value in an array (for array columns)
	 * @param column Column name to filter on
	 * @param value Array of values where at least one must be present
	 * @returns The QueryBuilder instance for chaining
	 */
	public inAny(column: string, value: unknown[]): QueryBuilder<T> {
		const filterBuilder = new FilterBuilder();
		filterBuilder.inAny(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	/**
	 * Builds the query string URL with all filters, orders, and pagination
	 * @returns The complete query string path
	 * @private
	 */
	private buildQueryString(): string {
		const params: string[] = [];

		if (this.selectColumns !== undefined && this.selectColumns !== "") {
			params.push(`select=${this.selectColumns}`);
		}

		for (const param of this.params) {
			if (param.operator === "or") {
				const orConditions = (param.value as FilterBuilderParam[])
					.map((p) => `${p.column}.${p.operator}.${this.formatValueOnly(p.value)}`)
					.join(",");
				params.push(`or=(${orConditions})`);
			} else {
				params.push(`${param.column}=${param.operator}.${this.formatValueOnly(param.value)}`);
			}
		}

		if (this.orderColumns.size() > 0) {
			params.push(`order=${this.orderColumns.join(",")}`);
		}

		if (this.limitValue !== undefined) {
			params.push(`limit=${this.limitValue}`);
		}

		if (this.offsetValue !== undefined) {
			params.push(`offset=${this.offsetValue}`);
		}

		let path = params.size() > 0 ? `${this.tableName}?${params.join("&")}` : this.tableName;
		if (this.backendType === "supabase") {
			path = `rest/v1/${path}`;
		}
		return path;
	}

	/**
	 * Formats a filter parameter for inclusion in the query string
	 * @param param The parameter to format
	 * @returns Formatted parameter string
	 * @private
	 */
	private formatFilterValue(param: FilterBuilderParam | QueryBuilderParam): string {
		return `${param.operator}.${this.formatValueOnly(param.value)}`;
	}

	/**
	 * Formats a value for inclusion in a filter
	 * @param value The value to format
	 * @returns Formatted value string
	 * @private
	 */
	private formatValueOnly(value: unknown): string {
		if (typeOf(value) === "table") {
			const arrayValue = value as unknown[];
			const formattedValues: string[] = [];
			for (const v of arrayValue) {
				if (typeIs(v, "string")) {
					formattedValues.push(`"${v}"`);
				} else {
					formattedValues.push(tostring(v));
				}
			}
			return `(${formattedValues.join(",")})`;
		}

		if (value === undefined) {
			return "null";
		}

		if (typeIs(value, "boolean")) {
			return `${value}`;
		}

		if (typeIs(value, "string")) {
			return `${value}`;
		}

		return `${value}`;
	}

	/**
	 * Executes the query and returns the results
	 * @param options Options for the execution
	 * @returns Response with the query results
	 */
	public execute<T = unknown>(options?: ExecuteOptions): ExecuteResponse<T[]> {
		const path = this.buildQueryString();

		let prefer = "";
		if (options?.count) {
			prefer = `count=${options.count}`;
		}
		if (this.rangeStart !== undefined && this.rangeEnd !== undefined) {
			prefer += (prefer.size() > 0 ? "," : "") + `range=${this.rangeStart}-${this.rangeEnd}`;
		}

		const response = this.postgrestRequest.request<T[]>(options?.head ? "HEAD" : "GET", path, undefined, {
			accept: "application/json",
			prefer: prefer.size() > 0 ? prefer : undefined,
		});

		let count: number | undefined = undefined;

		const contentRange =
			response.Headers["content-range"] !== undefined && response.Headers["content-range"] !== ""
				? response.Headers["content-range"]
				: response.Headers["Content-Range"];
		if (contentRange !== undefined && contentRange !== "") {
			const [countStr] = string.match(contentRange, "/(%d+)");
			if (countStr !== undefined && countStr !== "*") {
				const parsed = tonumber(countStr);
				count = parsed !== undefined ? parsed : undefined;
			}
		}

		if (!response.Success) {
			let errorMessage = response.StatusMessage;

			if (response.Body !== undefined) {
				if (typeOf(response.Body) === "table") {
					const body = response.Body as unknown as { message?: string; error?: string };
					if (body.message !== undefined && body.message !== "") {
						errorMessage = body.message;
					} else if (body.error !== undefined && body.error !== "") {
						errorMessage = body.error;
					}
				} else if (typeIs(response.Body, "string") && response.Body !== "") {
					errorMessage = response.Body as string;
				}
			}

			return {
				success: false,
				data: undefined,
				error: errorMessage,
				count,
				status: response.StatusCode,
				statusMessage: response.StatusMessage,
			};
		}

		return {
			success: true,
			data: response.Body,
			error: undefined,
			count,
			status: response.StatusCode,
			statusMessage: response.StatusMessage,
		};
	}

	/**
	 * Executes the query and returns a single result
	 * Automatically limits the query to 1 row
	 * @returns Response with a single result or error if no results
	 */
	public single<T = unknown>(): ExecuteResponse<T> {
		const result = this.limit(1).execute<T>();

		const singleData = result.data && result.data.size() > 0 ? result.data[0] : undefined;

		return {
			...result,
			data: singleData,
		} as ExecuteResponse<T>;
	}

	/**
	 * Executes the query and returns a single result if available
	 * Returns error if multiple rows match the query
	 * @returns Response with a single result or undefined if no results
	 */
	public maybeSingle<T = unknown>(): ExecuteResponse<T> {
		const result = this.limit(2).execute<T>();

		if (result.data && result.data.size() > 1) {
			return {
				...result,
				data: undefined,
				error: "Multiple rows returned",
			} as ExecuteResponse<T>;
		}

		const singleData = result.data && result.data.size() > 0 ? result.data[0] : undefined;

		return {
			...result,
			data: singleData,
		} as ExecuteResponse<T>;
	}

	/**
	 * Inserts records into the table
	 * @param values Single record or array of records to insert
	 * @param options Options for the insert operation
	 * @returns Response with the inserted data
	 */
	public insert<T = unknown>(
		values: Record<string, unknown> | Record<string, unknown>[],
		options?: ExecuteOptions,
	): ExecuteResponse<T> {
		let prefer = "return=representation";
		if (options?.returning === "minimal") {
			prefer = "return=minimal";
		}
		if (options?.count !== undefined) {
			prefer += `,count=${options.count}`;
		}

		const isValuesArray =
			typeOf(values) === "table" && typeOf((values as Record<string | number, unknown>)[0]) !== "nil";
		const body = isValuesArray ? { data: values as Record<string, unknown>[] } : values;

		let path = this.tableName;
		if (this.backendType === "supabase") {
			path = `rest/v1/${path}`;
		}

		const response = this.postgrestRequest.request<T>("POST", path, body as Record<string, unknown>, {
			accept: "application/json",
			prefer,
		});

		const count: number | undefined = undefined;

		if (!response.Success) {
			let errorMessage = response.StatusMessage;

			if (response.Body !== undefined) {
				if (typeOf(response.Body) === "table") {
					const body = response.Body as unknown as { message?: string; error?: string };
					if (body.message !== undefined && body.message !== "") {
						errorMessage = body.message;
					} else if (body.error !== undefined && body.error !== "") {
						errorMessage = body.error;
					}
				} else if (typeIs(response.Body, "string") && response.Body !== "") {
					errorMessage = response.Body as string;
				}
			}

			return {
				success: false,
				data: undefined,
				error: errorMessage,
				count,
				status: response.StatusCode,
				statusMessage: response.StatusMessage,
			};
		}

		return {
			success: true,
			data: response.Body,
			error: undefined,
			count,
			status: response.StatusCode,
			statusMessage: response.StatusMessage,
		};
	}

	/**
	 * Updates records in the table that match the filter conditions
	 * @param values Record with updated values
	 * @param options Options for the update operation
	 * @returns Response with the updated data
	 */
	public update<T = unknown>(values: Record<string, unknown>, options?: ExecuteOptions): ExecuteResponse<T> {
		const path = this.buildQueryString();

		let prefer = "return=representation";
		if (options?.returning === "minimal") {
			prefer = "return=minimal";
		}
		if (options?.count !== undefined) {
			prefer += `,count=${options.count}`;
		}

		const response = this.postgrestRequest.request<T>("PATCH", path, values, {
			accept: "application/json",
			prefer,
		});

		const count: number | undefined = undefined;

		if (!response.Success) {
			let errorMessage = response.StatusMessage;

			if (response.Body !== undefined) {
				if (typeOf(response.Body) === "table") {
					const body = response.Body as unknown as { message?: string; error?: string };
					if (body.message !== undefined && body.message !== "") {
						errorMessage = body.message;
					} else if (body.error !== undefined && body.error !== "") {
						errorMessage = body.error;
					}
				} else if (typeIs(response.Body, "string") && response.Body !== "") {
					errorMessage = response.Body as string;
				}
			}

			return {
				success: false,
				data: undefined,
				error: errorMessage,
				count,
				status: response.StatusCode,
				statusMessage: response.StatusMessage,
			};
		}

		return {
			success: true,
			data: response.Body,
			error: undefined,
			count,
			status: response.StatusCode,
			statusMessage: response.StatusMessage,
		};
	}

	/**
	 * Deletes records from the table that match the filter conditions
	 * @param options Options for the delete operation
	 * @returns Response with the deleted data
	 */
	public delete<T = unknown>(options?: ExecuteOptions): ExecuteResponse<T> {
		const path = this.buildQueryString();

		let prefer = "return=representation";
		if (options?.returning === "minimal") {
			prefer = "return=minimal";
		}
		if (options?.count !== undefined) {
			prefer += `,count=${options.count}`;
		}

		const response = this.postgrestRequest.request<T>("DELETE", path, undefined, {
			accept: "application/json",
			prefer,
		});

		const count: number | undefined = undefined;

		if (!response.Success) {
			let errorMessage = response.StatusMessage;

			if (response.Body !== undefined) {
				if (typeOf(response.Body) === "table") {
					const body = response.Body as unknown as { message?: string; error?: string };
					if (body.message !== undefined && body.message !== "") {
						errorMessage = body.message;
					} else if (body.error !== undefined && body.error !== "") {
						errorMessage = body.error;
					}
				} else if (typeIs(response.Body, "string") && response.Body !== "") {
					errorMessage = response.Body as string;
				}
			}

			return {
				success: false,
				data: undefined,
				error: errorMessage,
				count,
				status: response.StatusCode,
				statusMessage: response.StatusMessage,
			};
		}

		return {
			success: true,
			data: response.Body,
			error: undefined,
			count,
			status: response.StatusCode,
			statusMessage: response.StatusMessage,
		};
	}

	/**
	 * Upserts records into the table (insert if not exists, update if exists)
	 * @param values Single record or array of records to upsert
	 * @param options Options for the upsert operation, including onConflict column
	 * @returns Response with the upserted data
	 */
	public upsert<T = unknown>(
		values: Record<string, unknown> | Record<string, unknown>[],
		options?: ExecuteOptions,
	): ExecuteResponse<T> {
		let prefer = "return=representation";
		if (options?.returning === "minimal") {
			prefer = "return=minimal";
		}
		if (options?.count !== undefined) {
			prefer += `,count=${options.count}`;
		}

		const queryParams: string[] = [];
		if (options?.onConflict !== undefined && typeOf(options.onConflict) === "string" && options.onConflict !== "") {
			queryParams.push(`on_conflict=${options.onConflict}`);
		}

		// Construct the basic path
		let path = queryParams.size() > 0 ? `${this.tableName}?${queryParams.join("&")}` : this.tableName;

		// For Supabase backend, prepend /rest/v1/ to the path
		if (this.backendType === "supabase") {
			path = `rest/v1/${path}`;
		}

		const isValuesArray =
			typeOf(values) === "table" && typeOf((values as Record<string | number, unknown>)[0]) !== "nil";
		const body = isValuesArray ? { data: values as Record<string, unknown>[] } : values;
		const response = this.postgrestRequest.request<T>("POST", path, body as Record<string, unknown>, {
			accept: "application/json",
			prefer: prefer + ",resolution=merge-duplicates",
		});

		const count: number | undefined = undefined;

		if (!response.Success) {
			let errorMessage = response.StatusMessage;

			if (response.Body !== undefined) {
				if (typeOf(response.Body) === "table") {
					const body = response.Body as unknown as { message?: string; error?: string };
					if (body.message !== undefined && body.message !== "") {
						errorMessage = body.message;
					} else if (body.error !== undefined && body.error !== "") {
						errorMessage = body.error;
					}
				} else if (typeIs(response.Body, "string") && response.Body !== "") {
					errorMessage = response.Body as string;
				}
			}

			return {
				success: false,
				data: undefined,
				error: errorMessage,
				count,
				status: response.StatusCode,
				statusMessage: response.StatusMessage,
			};
		}

		return {
			success: true,
			data: response.Body,
			error: undefined,
			count,
			status: response.StatusCode,
			statusMessage: response.StatusMessage,
		};
	}
}
