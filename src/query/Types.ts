import { BackendType } from "../request/Types";
import QueryBuilder from "./QueryBuilder";

/**
 * Parameter structure used for query builder operations
 */
export interface QueryBuilderParam {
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
export interface ExecuteOptions {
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
export enum PaginationMethod {
	None,
	LimitOffset,
	Range,
}

/**
 * Types for controlling valid operation chains
 */

// Base type for the builder without pagination methods
export type QueryBuilderWithoutPagination<T extends BackendType> = Omit<
	QueryBuilder<T>,
	"limit" | "offset" | "range"
> & {
	limit(count: number): QueryBuilderWithLimitOffset<T>;
	offset(count: number): QueryBuilderWithLimitOffset<T>;
	range(from: number, to: number): QueryBuilderWithRange<T>;
};

// Type when limit or offset has been called
export type QueryBuilderWithLimitOffset<T extends BackendType> = Omit<QueryBuilder<T>, "range"> & {
	limit(count: number): QueryBuilderWithLimitOffset<T>;
	offset(count: number): QueryBuilderWithLimitOffset<T>;
};

// Type when range has been called
export type QueryBuilderWithRange<T extends BackendType> = Omit<QueryBuilder<T>, "limit" | "offset"> & {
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
