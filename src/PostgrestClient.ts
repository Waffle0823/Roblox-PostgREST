import QueryBuilder from "./query/QueryBuilder";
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
		};
	}

	public from(tableName: string) {
		return new QueryBuilder(this.baseUrl, this.token, "public", tableName);
	}

	public rpc(functionName: string) {
		return new RPCBuilder(this.baseUrl, this.token, "public", functionName);
	}

	// TODO: Implement OpenAPI endpoint
	// public openapi() {}
}
