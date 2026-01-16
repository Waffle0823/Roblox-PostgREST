import { Authorization } from "../request/Types";

export default class RPCBuilder {
	constructor(
		private baseUrl: string,
		private authorization: Authorization,
		private schema: string,
		private functionName: string,
	) {
		// TODO: Implement RPC functionality
	}
}
