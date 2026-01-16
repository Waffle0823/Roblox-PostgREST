import QueryBuilder from "./query/QueryBuilder";
import RPCBuilder from "./rpc/RPCBuilder";

/**
 * Authorization object for the PostgREST API
 */
type Authorization =
	| {
			type: "supabase";
			anonKey: string;
			userToken?: string;
	  }
	| {
			type: "vanilla";
			apiKey: string;
	  };

/**
 * Base class for PostgREST clients
 */
class ClientBase {
	protected baseUrl: string;
	protected authorization: Authorization;

	constructor(baseUrl: string, authorization: Authorization) {
		this.baseUrl = baseUrl;
		this.authorization = authorization;
	}

	/**
	 * Selects a specific schema to operate on
	 * @param schema The name of the schema to use
	 * @returns An object with methods for operating on the selected schema
	 */
	public schema(schema: string) {
		return {
			/**
			 * Creates a QueryBuilder for the specified table
			 * @param tableName The name of the table to query
			 * @returns A QueryBuilder instance configured for the table
			 */
			from: (tableName: string) => {
				// TODO: Handle authorization
				return new QueryBuilder(this.baseUrl, "this.authorization", schema, tableName);
			},
			/**
			 * Creates an RPCBuilder for calling a stored procedure
			 * @unimplemented
			 * @param functionName The name of the stored procedure to call
			 * @returns An RPCBuilder instance configured for the stored procedure
			 */
			rpc: (functionName: string) => {
				//TODO: Handle authorization
				return new RPCBuilder(this.baseUrl, "this.authorization", schema, functionName);
			},
		};
	}

	/**
	 * Creates a QueryBuilder for the specified table
	 * @param tableName The name of the table to query
	 * @returns A QueryBuilder instance configured for the table
	 */
	public from(tableName: string) {
		return new QueryBuilder(this.baseUrl, "this.authorization", "public", tableName);
	}

	/**
	 * Creates an RPCBuilder for calling a stored procedure
	 * @unimplemented
	 * @param functionName The name of the stored procedure to call
	 * @returns An RPCBuilder instance configured for the stored procedure
	 */
	public rpc(functionName: string) {
		return new RPCBuilder(this.baseUrl, "this.authorization", "public", functionName);
	}
}

/**
 * PostgrestClient provides a simplified interface to interact with a PostgreSQL database through a PostgREST API.
 * This client allows for querying tables and executing stored procedures.
 */
export class PostgrestClient extends ClientBase {
	/**
	 * Creates a new PostgrestClient instance
	 * @param baseUrl Base URL for the PostgREST API
	 * @param apiKey API key for the PostgREST API
	 */
	constructor(baseUrl: string, apiKey: string) {
		super(baseUrl, { type: "vanilla", apiKey });
	}

	/**
	 * Updates the authentication token used for requests
	 * @param token New authentication token for the PostgREST API
	 */
	public auth(token: string): void {
		this.authorization = { type: "vanilla", apiKey: token };
	}
}

/**
 * SupabaseClient provides a simplified interface to interact with a PostgreSQL database through a PostgREST API.
 * This client allows for querying tables and executing stored procedures.
 */
export class SupabaseClient extends ClientBase {
	/**
	 * Creates a new SupabaseClient instance
	 * @param baseUrl Base URL for the PostgREST API
	 * @param anonKey Anon key for the PostgREST API
	 * @param userToken User token for the PostgREST API
	 */
	constructor(baseUrl: string, anonKey: string, userToken?: string) {
		super(baseUrl, { type: "supabase", anonKey, userToken });
	}

	/**
	 * Updates the authentication token used for requests
	 * @param anonKey New authentication token for the PostgREST API
	 * @param userToken New user token for the PostgREST API
	 */
	public auth(anonKey: string, userToken?: string): void {
		this.authorization = { type: "supabase", anonKey, userToken };
	}
}
