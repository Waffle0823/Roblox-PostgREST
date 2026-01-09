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

	public eq(column: string, value: unknown): void;
	public eq(): {
		all: (column: string, value: unknown[]) => void;
		any: (column: string, value: unknown[]) => void;
	};

	public eq(
		column?: string,
		value?: unknown,
	): void | {
		all: (column: string, value: unknown[]) => void;
		any: (column: string, value: unknown[]) => void;
	} {
		if (column !== undefined && column !== "" && value !== undefined) {
			this.param = {
				column,
				operator: "eq",
				value,
			};
		} else {
			return {
				all: (column: string, value: unknown[]) => {
					this.all("eq", column, value);
				},
				any: (column: string, value: unknown[]) => {
					this.any("eq", column, value);
				},
			};
		}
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

	public match(column: string, value: unknown): void {
		this.param = {
			column,
			operator: "match",
			value,
		};
	}

	public imatch(column: string, value: unknown): void {
		this.param = {
			column,
			operator: "imatch",
			value,
		};
	}

	public in(column: string, value: undefined[]): void;
	public in(): {
		all: (column: string, value: unknown[]) => void;
		any: (column: string, value: unknown[]) => void;
	};

	public in(
		column?: string,
		value?: unknown[],
	): void | {
		all: (column: string, value: unknown[]) => void;
		any: (column: string, value: unknown[]) => void;
	} {
		if (column !== undefined && column !== "" && value !== undefined) {
			this.param = {
				column,
				operator: "in",
				value,
			};
		} else {
			return {
				all: (column: string, value: unknown[]) => {
					this.all("in", column, value);
				},
				any: (column: string, value: unknown[]) => {
					this.any("in", column, value);
				},
			};
		}

		return {
			all: (column: string, value: unknown[]) => {
				this.all("in", column, value);
			},
			any: (column: string, value: unknown[]) => {
				this.any("in", column, value);
			},
		};
	}

	public is(column: string, value: unknown): void {
		this.param = {
			column,
			operator: "is",
			value,
		};
	}

	public isdistinct(column: string, value: unknown): void {
		this.param = {
			column,
			operator: "isdistinct",
			value,
		};
	}

	public fts(column: string, value: unknown): void {
		this.param = {
			column,
			operator: "fts",
			value,
		};
	}

	public plfts(column: string, value: unknown): void {
		this.param = {
			column,
			operator: "plfts",
			value,
		};
	}

	public phfts(column: string, value: unknown): void {
		this.param = {
			column,
			operator: "phfts",
			value,
		};
	}

	public wfts(column: string, value: unknown): void {
		this.param = {
			column,
			operator: "wfts",
			value,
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

	_get() {
		return this.param;
	}
}
