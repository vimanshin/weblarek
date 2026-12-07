import type { IEvents } from '../base/Events';

export class OrderSubmission {
    private pending = false;
    private error = '';

    constructor(private readonly events: IEvents) {}

    isPending(): boolean {
        return this.pending;
    }

    getError(): string {
        return this.error;
    }

    start(): void {
        if (this.pending) return;
        this.pending = true;
        this.error = '';
        this.events.emit('submission:changed');
    }

    finish(error = ''): void {
        if (!this.pending) return;
        this.pending = false;
        this.error = error;
        this.events.emit('submission:changed');
    }

    clearError(): void {
        if (!this.error) return;
        this.error = '';
        this.events.emit('submission:changed');
    }
}
