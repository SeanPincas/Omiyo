export interface FieldProblem {
	field: string | null;
	message: string;
}

const UNEXPECTED = 'Something went wrong. Please try again.';

/** A failed backend request, with a message that is safe to show. */
export class ApiError extends Error {
	readonly status: number;
	readonly code: string;
	readonly details: FieldProblem[];
	/** Seconds to wait before trying again, when the backend says so. */
	readonly retryAfter: number | null;

	constructor(
		status: number,
		code: string,
		message: string,
		extra: { details?: FieldProblem[]; retryAfter?: number | null; cause?: unknown } = {}
	) {
		super(message, { cause: extra.cause });
		this.name = 'ApiError';
		this.status = status;
		this.code = code;
		this.details = extra.details ?? [];
		this.retryAfter = extra.retryAfter ?? null;
	}

	/** Reads the backend's error shape: {"error": {"code", "message", "details"}}. */
	static async fromResponse(response: Response): Promise<ApiError> {
		const retryAfter = Number(response.headers.get('Retry-After')) || null;
		const body = (await response.json().catch(() => null)) as {
			error?: { code?: string; message?: string; details?: FieldProblem[] };
		} | null;
		const error = body?.error;
		if (!error?.code || !error.message) {
			return new ApiError(response.status, 'UNKNOWN', UNEXPECTED, { retryAfter });
		}
		// The backend hides the cause of its own failures, so use our calmer words.
		const message = response.status === 500 ? UNEXPECTED : error.message;
		return new ApiError(response.status, error.code, message, {
			details: error.details,
			retryAfter
		});
	}

	static unreachable(cause: unknown): ApiError {
		return new ApiError(
			503,
			'UNREACHABLE',
			'Omiyo is not answering right now. Please try again in a moment.',
			{ cause }
		);
	}
}
