import { Accept, Headers } from "./Types";

export function setContentType(headers: Headers) {
	headers["Content-Type"] = "application/json";
}

export function setAuthorization(headers: Headers, token: string) {
	headers["Authorization"] = `Bearer ${token}`;
	headers["apikey"] = token;
}

export function setAccept(headers: Headers, accept: Accept) {
	headers["Accept"] = accept;
}

export function setPrefer(headers: Headers, prefer: string) {
	headers["Prefer"] = prefer;
}
