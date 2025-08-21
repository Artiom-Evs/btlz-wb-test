export class WbApiError extends Error {
    body: any;

    constructor(status: number, body: any) {
        super(`Status: ${status}`);
        this.body = body;
    }
}
