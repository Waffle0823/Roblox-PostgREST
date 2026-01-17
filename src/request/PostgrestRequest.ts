import { HttpService } from "@rbxts/services";
import { Accept, Authorization, BackendType, Method } from "./Types";
import { setAccept, setAuthorization, setContentType, setPrefer } from "./Headers";

type RequestOptions = {
	accept: Accept;
	prefer?: string;
};

export interface PostgrestResponse<T> {
	Success: boolean;
	StatusCode: number;
	StatusMessage: string;
	Headers: Record<string, string>;
	Body: T;
}

export default class PostgrestRequest {
	constructor(
		private baseUrl: string,
		private authorization: Authorization,
		private backendType: BackendType,
	) {}

	public request<T = unknown>(
		method: Method,
		path: string,
		body?: Record<string, unknown>,
		options?: RequestOptions,
	): PostgrestResponse<T> {
		// TODO: Validate path

		let url;
		switch (this.backendType) {
			case BackendType.vanilla:
				url = `${this.baseUrl}/${path}`;
				break;
			case BackendType.supabase:
				url = `${this.baseUrl}/rest/v1/${path}`;
				break;
		}

		const headers: Record<string, string> = {};

		if (body !== undefined) {
			setContentType(headers);
		}

		setAuthorization(headers, this.authorization);

		if (options?.accept !== undefined) {
			setAccept(headers, options.accept);
		}

		if (options?.prefer !== undefined && options.prefer !== "") {
			setPrefer(headers, options.prefer);
		}

		const response = HttpService.RequestAsync({
			Url: url,
			Method: method,
			Headers: headers,
			Body: body ? HttpService.JSONEncode(body) : undefined,
		});

		// TODO: Use response.Headers["Content-Type"] to determine if we should parse the body
		if (
			response.Body !== undefined &&
			response.Body !== "" &&
			(options?.accept === "application/json" ||
				options?.accept === "application/openapi+json" ||
				options?.accept === "application/geo+json" ||
				options?.accept === "application/vnd.pgrst.plan" ||
				options?.accept === "application/vnd.pgrst.object" ||
				options?.accept === "application/vnd.pgrst.array")
		) {
			return {
				Success: response.Success,
				StatusCode: response.StatusCode,
				StatusMessage: response.StatusMessage,
				Headers: response.Headers,
				Body: HttpService.JSONDecode(response.Body) as T,
			} as PostgrestResponse<T>;
		} else {
			return {
				Success: response.Success,
				StatusCode: response.StatusCode,
				StatusMessage: response.StatusMessage,
				Headers: response.Headers,
				Body: response.Body as T,
			} as PostgrestResponse<T>;
		}
	}
}
