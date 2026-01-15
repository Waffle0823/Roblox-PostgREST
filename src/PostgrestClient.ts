import QueryBuilder from "./query/QueryBuilder";
import MutationBuilder from "./query/MutationBuilder";
import RPCBuilder from "./rpc/RPCBuilder";

export default class PostgrestClient {
	protected baseUrl: string;
	protected token: string;

	constructor(baseUrl: string, token: string) {
		this.baseUrl = baseUrl;
		this.token = token;
	}

	public auth(token: string): void {
		this.token = token;
	}

	public schema(schema: string) {
		return {
			from: (tableName: string) => {
				return new QueryBuilder(this.baseUrl, this.token, schema, tableName);
			},
			rpc: (functionName: string) => {
				return new RPCBuilder(this.baseUrl, this.token, schema, functionName);
			},
			insert: (tableName: string) => {
				return new MutationBuilder(this.baseUrl, this.token, schema, tableName);
			},
			update: (tableName: string) => {
				return new MutationBuilder(this.baseUrl, this.token, schema, tableName);
			},
			delete: (tableName: string) => {
				return new MutationBuilder(this.baseUrl, this.token, schema, tableName);
			},
			upsert: (tableName: string) => {
				return new MutationBuilder(this.baseUrl, this.token, schema, tableName);
			},
		};
	}

	public from(tableName: string) {
		return new QueryBuilder(this.baseUrl, this.token, "public", tableName);
	}

	public rpc(functionName: string) {
		return new RPCBuilder(this.baseUrl, this.token, "public", functionName);
	}

	/**
	 * Create a builder for inserting records into a table
	 * @param tableName The table to insert into
	 * @returns A MutationBuilder for the insert operation
	 */
	public insert(tableName: string) {
		return new MutationBuilder(this.baseUrl, this.token, "public", tableName);
	}

	/**
	 * Create a builder for updating records in a table
	 * @param tableName The table to update
	 * @returns A MutationBuilder for the update operation
	 */
	public update(tableName: string) {
		return new MutationBuilder(this.baseUrl, this.token, "public", tableName);
	}

	/**
	 * Create a builder for deleting records from a table
	 * @param tableName The table to delete from
	 * @returns A MutationBuilder for the delete operation
	 */
	public delete(tableName: string) {
		return new MutationBuilder(this.baseUrl, this.token, "public", tableName);
	}

	/**
	 * Create a builder for upserting records into a table (insert if not exists, update if exists)
	 * @param tableName The table to upsert into
	 * @returns A MutationBuilder for the upsert operation
	 */
	public upsert(tableName: string) {
		return new MutationBuilder(this.baseUrl, this.token, "public", tableName);
	}

	// TODO: Implement OpenAPI endpoint
	// public openapi() {}
}
