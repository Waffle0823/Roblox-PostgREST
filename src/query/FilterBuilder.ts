interface FilterBuilderParam {
	column: string;
	operator: string;
	value: unknown;
}

export default class FilterBuilder {
	public eq(column: string, value: unknown): FilterBuilderParam {
		return {
			column,
			operator: "eq",
			value,
		};
	}

	public gt(column: string, value: unknown): FilterBuilderParam {
		return {
			column,
			operator: "gt",
			value,
		};
	}

	public gte(column: string, value: unknown): FilterBuilderParam {
		return {
			column,
			operator: "gte",
			value,
		};
	}

	public lt(column: string, value: unknown): FilterBuilderParam {
		return {
			column,
			operator: "lt",
			value,
		};
	}

	public lte(column: string, value: unknown): FilterBuilderParam {
		return {
			column,
			operator: "lte",
			value,
		};
	}

	public neq(column: string, value: unknown): FilterBuilderParam {
		return {
			column,
			operator: "neq",
			value,
		};
	}

	public like(column: string, value: unknown): FilterBuilderParam {
		return {
			column,
			operator: "like",
			value,
		};
	}

	public ilike(column: string, value: unknown): FilterBuilderParam {
		return {
			column,
			operator: "ilike",
			value,
		};
	}

	public match(column: string, value: unknown): FilterBuilderParam {
		return {
			column,
			operator: "match",
			value,
		};
	}

	public imatch(column: string, value: unknown): FilterBuilderParam {
		return {
			column,
			operator: "imatch",
			value,
		};
	}

	public in(column: string, value: unknown[]): FilterBuilderParam {
		return {
			column,
			operator: "in",
			value,
		};
	}

	public is(column: string, value: unknown): FilterBuilderParam {
		return {
			column,
			operator: "is",
			value,
		};
	}

	public isdistinct(column: string, value: unknown): FilterBuilderParam {
		return {
			column,
			operator: "isdistinct",
			value,
		};
	}

	public fts(column: string, value: unknown): FilterBuilderParam {
		return {
			column,
			operator: "fts",
			value,
		};
	}

	public plfts(column: string, value: unknown): FilterBuilderParam {
		return {
			column,
			operator: "plfts",
			value,
		};
	}

	public phfts(column: string, value: unknown): FilterBuilderParam {
		return {
			column,
			operator: "phfts",
			value,
		};
	}

	public wfts(column: string, value: unknown): FilterBuilderParam {
		return {
			column,
			operator: "wfts",
			value,
		};
	}

	public cs(column: string, value: unknown[]): FilterBuilderParam {
		return {
			column,
			operator: "cs",
			value,
		};
	}

	public cd(column: string, value: unknown[]): FilterBuilderParam {
		return {
			column,
			operator: "cd",
			value,
		};
	}

	public ov(column: string, value: unknown[]): FilterBuilderParam {
		return {
			column,
			operator: "ov",
			value,
		};
	}

	public sl(column: string, value: unknown[]): FilterBuilderParam {
		return {
			column,
			operator: "sl",
			value,
		};
	}

	public sr(column: string, value: unknown[]): FilterBuilderParam {
		return {
			column,
			operator: "sr",
			value,
		};
	}

	public nxr(column: string, value: unknown[]): FilterBuilderParam {
		return {
			column,
			operator: "nxr",
			value,
		};
	}

	public nxl(column: string, value: unknown[]): FilterBuilderParam {
		return {
			column,
			operator: "nxl",
			value,
		};
	}

	public adj(column: string, value: unknown[]): FilterBuilderParam {
		return {
			column,
			operator: "adj",
			value,
		};
	}
}
