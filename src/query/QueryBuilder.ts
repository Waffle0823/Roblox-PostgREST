import PostgrestRequest from "../request/PostgrestRequest";
import FilterBuilder, { FilterBuilderParam } from "./FilterBuilder";

interface QueryBuilderParam {
	column: string;
	operator: string;
	value: unknown;
}

interface ExecuteOptions {
	count?: "exact" | "planned" | "estimated";
	head?: boolean;
}

interface ExecuteResponse<T> {
	data: T[] | undefined;
	error: string | undefined;
	count: number | undefined;
	status: number;
	statusMessage: string;
}

export default class QueryBuilder {
	private params: QueryBuilderParam[] = [];
	private selectColumns: string = "*";
	private orderColumns: string[] = [];
	private limitValue?: number;
	private offsetValue?: number;
	private rangeStart?: number;
	private rangeEnd?: number;
	private postgrestRequest: PostgrestRequest;

	constructor(
		private baseUrl: string,
		private token: string,
		private schema: string,
		private tableName: string,
	) {
		this.postgrestRequest = new PostgrestRequest(this.baseUrl, this.token);
	}

	public select(columns: string = "*"): QueryBuilder {
		this.selectColumns = columns;
		return this;
	}

	public order(column: string, options?: { ascending?: boolean; nullsFirst?: boolean }): QueryBuilder {
		const ascending = options?.ascending ?? true;
		const nullsFirst = options?.nullsFirst;

		let orderStr = `${column}.${ascending ? "asc" : "desc"}`;
		if (nullsFirst !== undefined) {
			orderStr += `.nulls${nullsFirst ? "first" : "last"}`;
		}

		this.orderColumns.push(orderStr);
		return this;
	}

	public limit(count: number): QueryBuilder {
		this.limitValue = count;
		return this;
	}

	public offset(count: number): QueryBuilder {
		this.offsetValue = count;
		return this;
	}

	public range(from: number, to: number): QueryBuilder {
		this.rangeStart = from;
		this.rangeEnd = to;
		return this;
	}

	public eq(column: string, value: unknown): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.eq(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public gt(column: string, value: unknown): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.gt(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public gte(column: string, value: unknown): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.gte(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public lt(column: string, value: unknown): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.lt(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public lte(column: string, value: unknown): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.lte(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public neq(column: string, value: unknown): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.neq(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public like(column: string, value: unknown): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.like(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public ilike(column: string, value: unknown): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.ilike(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public match(column: string, value: unknown): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.match(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public imatch(column: string, value: unknown): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.imatch(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public in(column: string, value: unknown[]): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.in(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public is(column: string, value: unknown): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.is(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public isdistinct(column: string, value: unknown): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.isdistinct(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public fts(column: string, value: unknown): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.fts(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public plfts(column: string, value: unknown): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.plfts(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public phfts(column: string, value: unknown): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.phfts(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public wfts(column: string, value: unknown): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.wfts(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public cs(column: string, value: unknown[]): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.cs(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public cd(column: string, value: unknown[]): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.cd(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public ov(column: string, value: unknown[]): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.ov(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public sl(column: string, value: unknown[]): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.sl(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public sr(column: string, value: unknown[]): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.sr(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public nxr(column: string, value: unknown[]): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.nxr(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public nxl(column: string, value: unknown[]): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.nxl(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public adj(column: string, value: unknown[]): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.adj(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public not(fn: (f: FilterBuilder) => void): QueryBuilder {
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

	public or(fns: ((f: FilterBuilder) => void)[]): QueryBuilder {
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

	public inAll(column: string, value: unknown[]): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.in().all(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public eqAll(column: string, value: unknown[]): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.eq().all(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public inAny(column: string, value: unknown[]): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.in().any(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public eqAny(column: string, value: unknown[]): QueryBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.eq().any(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	private buildQueryString(): string {
		const params: string[] = [];

		if (this.selectColumns !== undefined && this.selectColumns !== "") {
			params.push(`select=${this.selectColumns}`);
		}

		for (const param of this.params) {
			if (param.operator === "or") {
				const orConditions = (param.value as FilterBuilderParam[])
					.map((p) => this.formatFilterValue(p))
					.join(",");
				params.push(`or=(${orConditions})`);
			} else {
				const key = param.column;
				const value = this.formatFilterValue(param);
				params.push(`${key}=${value}`);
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

		return params.size() > 0 ? `${this.tableName}?${params.join("&")}` : this.tableName;
	}

	private formatFilterValue(param: FilterBuilderParam | QueryBuilderParam): string {
		const { operator, value } = param;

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
			const formattedArray = formattedValues.join(",");
			return `${operator}.(${formattedArray})`;
		}

		if (value === undefined) {
			return `${operator}.null`;
		}

		if (typeIs(value, "boolean")) {
			return `${operator}.${value}`;
		}

		if (typeIs(value, "string")) {
			return `${operator}.${value}`;
		}

		return `${operator}.${value}`;
	}

	public execute<T = unknown>(options?: ExecuteOptions): ExecuteResponse<T> {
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
			const matches = contentRange.match("/(%d+|%*)") as string[];
			if (matches !== undefined && matches[1] !== undefined && matches[1] !== "*") {
				const parsed = tonumber(matches[1]);
				count = parsed !== undefined ? parsed : undefined;
			}
		}

		if (!response.Success) {
			return {
				data: undefined,
				error: response.StatusMessage,
				count,
				status: response.StatusCode,
				statusMessage: response.StatusMessage,
			};
		}

		return {
			data: response.Body,
			error: undefined,
			count,
			status: response.StatusCode,
			statusMessage: response.StatusMessage,
		};
	}

	public single<T = unknown>(): ExecuteResponse<T> {
		const result = this.limit(1).execute<T>();

		const singleData = result.data && result.data.size() > 0 ? result.data[0] : undefined;

		return {
			...result,
			data: singleData,
		} as ExecuteResponse<T>;
	}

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
}
