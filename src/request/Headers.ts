import { Accept, Authorization, BackendType, Headers } from "./Types";

export function setContentType(headers: Headers) {
	headers["Content-Type"] = "application/json";
}

export function setAuthorization(headers: Headers, authorization: Authorization) {
	switch (authorization.type) {
		case BackendType.vanilla:
			headers["Authorization"] = `Bearer ${authorization.apiKey}`;
			break;
		case BackendType.supabase:
			headers["apikey"] = authorization.anonKey;
			if (authorization.userToken !== undefined && authorization.userToken !== "") {
				headers["Authorization"] = `Bearer ${authorization.userToken}`;
			}
			break;
	}
}

export function setAccept(headers: Headers, accept: Accept) {
	headers["Accept"] = accept;
}

export function setPrefer(headers: Headers, prefer: string) {
	headers["Prefer"] = prefer;
}
