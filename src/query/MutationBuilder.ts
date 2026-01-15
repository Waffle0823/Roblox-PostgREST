import PostgrestRequest from "../request/PostgrestRequest";
import FilterBuilder, { FilterBuilderParam } from "./FilterBuilder";

interface ExecuteOptions {
	count?: "exact" | "planned" | "estimated";
	returning?: "minimal" | "representation";
}

interface ExecuteResponse<T> {
	data: T | undefined;
	error: string | undefined;
	count: number | undefined;
	status: number;
	statusMessage: string;
}

export default class MutationBuilder {
	private params: { column: string; operator: string; value: unknown }[] = [];
	private postgrestRequest: PostgrestRequest;

	constructor(
		private baseUrl: string,
		private token: string,
		private schema: string,
		private tableName: string,
	) {
		this.postgrestRequest = new PostgrestRequest(this.baseUrl, this.token);
	}

	public eq(column: string, value: unknown): MutationBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.eq(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public gt(column: string, value: unknown): MutationBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.gt(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public gte(column: string, value: unknown): MutationBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.gte(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public lt(column: string, value: unknown): MutationBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.lt(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public lte(column: string, value: unknown): MutationBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.lte(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public neq(column: string, value: unknown): MutationBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.neq(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public is(column: string, value: undefined | boolean): MutationBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.is(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public in(column: string, value: unknown[]): MutationBuilder {
		const filterBuilder = new FilterBuilder();
		filterBuilder.in(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public not(fn: (f: FilterBuilder) => void): MutationBuilder {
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

	public or(...fns: ((f: FilterBuilder) => void)[]): MutationBuilder {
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
		const response = this.postgrestRequest.request<T>("POST", this.tableName, body as Record<string, unknown>, {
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
				data: undefined,
				error: errorMessage,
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
				data: undefined,
				error: errorMessage,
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
				data: undefined,
				error: errorMessage,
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

	public upsert<T = unknown>(
		values: Record<string, unknown> | Record<string, unknown>[],
		options?: ExecuteOptions & { onConflict?: string },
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

		const path = queryParams.size() > 0 ? `${this.tableName}?${queryParams.join("&")}` : this.tableName;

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
				data: undefined,
				error: errorMessage,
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

	private buildQueryString(): string {
		const params: string[] = [];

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

		return params.size() > 0 ? `${this.tableName}?${params.join("&")}` : this.tableName;
	}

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
}
