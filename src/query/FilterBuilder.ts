export interface FilterBuilderParam {
	column: string;
	operator: string;
	value: unknown;
}

export default class FilterBuilder {
	private param: FilterBuilderParam = {
		column: "",
		operator: "",
		value: undefined,
	};

	public eq(column: string, value: unknown): void {
		this.param = {
			column,
			operator: "eq",
			value,
		};
	}

	public gt(column: string, value: unknown): void {
		this.param = {
			column,
			operator: "gt",
			value,
		};
	}

	public gte(column: string, value: unknown): void {
		this.param = {
			column,
			operator: "gte",
			value,
		};
	}

	public lt(column: string, value: unknown): void {
		this.param = {
			column,
			operator: "lt",
			value,
		};
	}

	public lte(column: string, value: unknown): void {
		this.param = {
			column,
			operator: "lte",
			value,
		};
	}

	public neq(column: string, value: unknown): void {
		this.param = {
			column,
			operator: "neq",
			value,
		};
	}

	public like(column: string, value: unknown): void {
		this.param = {
			column,
			operator: "like",
			value,
		};
	}

	public ilike(column: string, value: unknown): void {
		this.param = {
			column,
			operator: "ilike",
			value,
		};
	}

	public match(values: Record<string, unknown>): void {
		this.param = {
			column: "",
			operator: "match",
			value: values,
		};
	}

	public imatch(values: Record<string, unknown>): void {
		this.param = {
			column: "",
			operator: "imatch",
			value: values,
		};
	}

	public in(column: string, value: unknown[]): void {
		this.param = {
			column,
			operator: "in",
			value,
		};
	}

	public inAll(column: string, value: unknown[]): void {
		this.all("in", column, value);
	}

	public inAny(column: string, value: unknown[]): void {
		this.any("in", column, value);
	}

	public is(column: string, value: undefined | boolean): void {
		this.param = {
			column,
			operator: "is",
			value,
		};
	}

	/**
	 * @deprecated This method is rarely used. Consider using other comparison methods instead.
	 */
	public isdistinct(column: string, value: unknown): void {
		this.param = {
			column,
			operator: "isdistinct",
			value,
		};
	}

	public fts(column: string, query: string, options?: { language?: string }): void {
		const operator = options?.language !== undefined ? `fts(${options.language})` : "fts";
		this.param = {
			column,
			operator,
			value: query,
		};
	}

	public plfts(column: string, query: string, options?: { language?: string }): void {
		const operator = options?.language !== undefined ? `plfts(${options.language})` : "plfts";
		this.param = {
			column,
			operator,
			value: query,
		};
	}

	public phfts(column: string, query: string, options?: { language?: string }): void {
		const operator = options?.language !== undefined ? `phfts(${options.language})` : "phfts";
		this.param = {
			column,
			operator,
			value: query,
		};
	}

	public wfts(column: string, query: string, options?: { language?: string }): void {
		const operator = options?.language !== undefined ? `wfts(${options.language})` : "wfts";
		this.param = {
			column,
			operator,
			value: query,
		};
	}

	public cs(column: string, value: unknown[]): void {
		this.param = {
			column,
			operator: "cs",
			value,
		};
	}

	public cd(column: string, value: unknown[]): void {
		this.param = {
			column,
			operator: "cd",
			value,
		};
	}

	public ov(column: string, value: unknown[]): void {
		this.param = {
			column,
			operator: "ov",
			value,
		};
	}

	public sl(column: string, value: unknown[]): void {
		this.param = {
			column,
			operator: "sl",
			value,
		};
	}

	public sr(column: string, value: unknown[]): void {
		this.param = {
			column,
			operator: "sr",
			value,
		};
	}

	public nxr(column: string, value: unknown[]): void {
		this.param = {
			column,
			operator: "nxr",
			value,
		};
	}

	public nxl(column: string, value: unknown[]): void {
		this.param = {
			column,
			operator: "nxl",
			value,
		};
	}

	public adj(column: string, value: unknown[]): void {
		this.param = {
			column,
			operator: "adj",
			value,
		};
	}

	private all(parentOperator: string, column: string, value: unknown[]) {
		this.param = {
			column,
			operator: `${parentOperator}.all`,
			value,
		};
	}

	private any(parentOperator: string, column: string, value: unknown[]) {
		this.param = {
			column,
			operator: `${parentOperator}.any`,
			value,
		};
	}

	/** @internal */
	_get() {
		return this.param;
	}
}
