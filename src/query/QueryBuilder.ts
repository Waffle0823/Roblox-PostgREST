import FilterBuilder, { FilterBuilderParam } from "./FilterBuilder";

interface QueryBuilderParam {
	column: string;
	operator: string;
	value: unknown;
}

export default class QueryBuilder {
	private params: QueryBuilderParam[] = [];

	constructor(baseUrl: string, token: string, schema: string, tableName: string) {
		// TODO: Implement query builder functionality
	}

	public eq(column: string, value: unknown) {
		const filterBuilder = new FilterBuilder();
		filterBuilder.eq(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public gt(column: string, value: unknown) {
		const filterBuilder = new FilterBuilder();
		filterBuilder.gt(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public gte(column: string, value: unknown) {
		const filterBuilder = new FilterBuilder();
		filterBuilder.gte(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public lt(column: string, value: unknown) {
		const filterBuilder = new FilterBuilder();
		filterBuilder.lt(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public lte(column: string, value: unknown) {
		const filterBuilder = new FilterBuilder();
		filterBuilder.lte(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public neq(column: string, value: unknown) {
		const filterBuilder = new FilterBuilder();
		filterBuilder.neq(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public like(column: string, value: unknown) {
		const filterBuilder = new FilterBuilder();
		filterBuilder.like(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public ilike(column: string, value: unknown) {
		const filterBuilder = new FilterBuilder();
		filterBuilder.ilike(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public match(column: string, value: unknown) {
		const filterBuilder = new FilterBuilder();
		filterBuilder.match(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public imatch(column: string, value: unknown) {
		const filterBuilder = new FilterBuilder();
		filterBuilder.imatch(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public in(column: string, value: unknown[]) {
		const filterBuilder = new FilterBuilder();
		filterBuilder.in(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public is(column: string, value: unknown) {
		const filterBuilder = new FilterBuilder();
		filterBuilder.is(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public isdistinct(column: string, value: unknown) {
		const filterBuilder = new FilterBuilder();
		filterBuilder.isdistinct(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public fts(column: string, value: unknown) {
		const filterBuilder = new FilterBuilder();
		filterBuilder.fts(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public plfts(column: string, value: unknown) {
		const filterBuilder = new FilterBuilder();
		filterBuilder.plfts(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public phfts(column: string, value: unknown) {
		const filterBuilder = new FilterBuilder();
		filterBuilder.phfts(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public wfts(column: string, value: unknown) {
		const filterBuilder = new FilterBuilder();
		filterBuilder.wfts(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public cs(column: string, value: unknown[]) {
		const filterBuilder = new FilterBuilder();
		filterBuilder.cs(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public cd(column: string, value: unknown[]) {
		const filterBuilder = new FilterBuilder();
		filterBuilder.cd(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public ov(column: string, value: unknown[]) {
		const filterBuilder = new FilterBuilder();
		filterBuilder.ov(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public sl(column: string, value: unknown[]) {
		const filterBuilder = new FilterBuilder();
		filterBuilder.sl(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public sr(column: string, value: unknown[]) {
		const filterBuilder = new FilterBuilder();
		filterBuilder.sr(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public nxr(column: string, value: unknown[]) {
		const filterBuilder = new FilterBuilder();
		filterBuilder.nxr(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public nxl(column: string, value: unknown[]) {
		const filterBuilder = new FilterBuilder();
		filterBuilder.nxl(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}

	public adj(column: string, value: unknown[]) {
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

	public or(fns: ((f: FilterBuilder) => FilterBuilderParam)[]): QueryBuilder {
		const children = fns.map((fn) => {
			const fb = new FilterBuilder();
			return fn(fb);
		});

		this.params.push({
			column: "",
			operator: "or",
			value: children,
		});

		return this;
	}

	public all(column: string, value: unknown[]) {
		const filterBuilder = new FilterBuilder();
		filterBuilder.in().all(column, value);
		this.params.push(filterBuilder._get());

		return this;
	}
}
