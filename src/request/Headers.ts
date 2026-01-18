import { Accept, Authorization, BackendType, Headers } from "./Types";

export function setContentType(headers: Headers) {
	headers["Content-Type"] = "application/json";
}

export function setAuthorization(
	headers: Headers,
	authorization: Authorization<BackendType>,
	backendType: BackendType,
) {
	if (backendType === "vanilla") {
		const vanillaAuth = authorization as unknown as Authorization<"vanilla">;
		headers["Authorization"] = `Bearer ${vanillaAuth.apiKey}`;
	} else if (backendType === "supabase") {
		const supabaseAuth = authorization as unknown as Authorization<"supabase">;
		headers["apikey"] = supabaseAuth.anonKey;
		if (supabaseAuth.userToken !== undefined && supabaseAuth.userToken !== "") {
			headers["Authorization"] = `Bearer ${supabaseAuth.userToken}`;
		}
	}
}

export function setAccept(headers: Headers, accept: Accept) {
	headers["Accept"] = accept;
}

export function setPrefer(headers: Headers, prefer: string) {
	headers["Prefer"] = prefer;
}
