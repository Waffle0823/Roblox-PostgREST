export type Headers = Record<string, string>;
export type Method = "GET" | "HEAD" | "POST" | "PUT" | "DELETE" | "PATCH";
export type Accept =
	| "application/json"
	| "text/csv"
	| "application/openapi+json"
	| "application/geo+json"
	| "*/*"
	| "application/vnd.pgrst.plan"
	| "application/vnd.pgrst.object"
	| "application/vnd.pgrst.array";
export type BackendType = "vanilla" | "supabase";
export type Authorization<T extends BackendType> = T extends "vanilla"
	? {
			apiKey: string;
		}
	: T extends "supabase"
		? {
				anonKey: string;
				userToken?: string;
			}
		: never;
