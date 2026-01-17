export type Headers = Record<string, string>;
export type Method = "GET" | "HEAD" | "POST" | "PUT" | "DELETE" | "PATCH";
export enum BackendType {
	vanilla,
	supabase,
}
export type Accept =
	| "application/json"
	| "text/csv"
	| "application/openapi+json"
	| "application/geo+json"
	| "*/*"
	| "application/vnd.pgrst.plan"
	| "application/vnd.pgrst.object"
	| "application/vnd.pgrst.array";
export type Authorization =
	| {
			type: BackendType.vanilla;
			apiKey: string;
	  }
	| {
			type: BackendType.supabase;
			anonKey: string;
			userToken?: string;
	  };
