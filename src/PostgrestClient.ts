import QueryBuilder from "./query/QueryBuilder";
import RPCBuilder from "./rpc/RPCBuilder";

/**
 * PostgrestClient provides a simplified interface to interact with a PostgreSQL database through a PostgREST API.
 * This client allows for querying tables and executing stored procedures.
 */
export default class PostgrestClient {
	/** Base URL for the PostgREST API */
	protected baseUrl: string;

	/** Authentication token for the PostgREST API */
	protected token: string;

	/**
	 * Creates a new PostgrestClient instance
	 * @param baseUrl Base URL for the PostgREST API
	 * @param token Authentication token for the PostgREST API
	 */
	constructor(baseUrl: string, token: string) {
		this.baseUrl = baseUrl;
		this.token = token;
	}

	/**
	 * Updates the authentication token used for requests
	 * @param token New authentication token for the PostgREST API
	 */
	public auth(token: string): void {
		this.token = token;
	}

	/**
	 * Selects a specific schema to operate on
	 * @param schema The name of the schema to use
	 * @returns An object with methods for operating on the selected schema
	 */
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

	/**
	 * Creates a QueryBuilder for the specified table
	 * @param tableName The name of the table to query
	 * @returns A QueryBuilder instance configured for the table
	 */
	public from(tableName: string) {
		return new QueryBuilder(this.baseUrl, this.token, "public", tableName);
	}

	/**
	 * Creates an RPCBuilder for calling a stored procedure
	 * @param functionName The name of the stored procedure to call
	 * @returns An RPCBuilder instance configured for the stored procedure
	 */
	public rpc(functionName: string) {
		return new RPCBuilder(this.baseUrl, this.token, "public", functionName);
	}

	/**
	 * TODO: Implement OpenAPI endpoint
	 * This method will expose the OpenAPI specification of the PostgREST API
	 */
	// public openapi() {}
}
