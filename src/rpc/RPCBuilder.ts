import { Authorization } from "../request/Types";
import { BackendType } from "../request/Types";

export default class RPCBuilder<T extends BackendType> {
	constructor(
		private baseUrl: string,
		private authorization: Authorization<T>,
		private schema: string,
		private functionName: string,
	) {
		// TODO: Implement RPC functionality
	}
}
