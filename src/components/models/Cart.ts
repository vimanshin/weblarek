import type { IProduct } from '../../types';
import type { IEvents } from '../base/Events';

export class Cart {
    private items: IProduct[] = [];
    private readonly events: IEvents;

    constructor(events: IEvents) {
        this.events = events;
    }

    getItems(): IProduct[] {
        return [...this.items];
    }

    hasItem(id: string): boolean {
        return this.items.some((item) => item.id === id);
    }

    addItem(item: IProduct): void {
        if (this.hasItem(item.id)) {
            return;
        }

        this.items.push(item);
        this.events.emit('cart:items-changed');
    }

    removeItem(id: string): void {
        const remainingItems = this.items.filter((item) => item.id !== id);
        if (remainingItems.length === this.items.length) {
            return;
        }

        this.items = remainingItems;
        this.events.emit('cart:items-changed');
    }

    clear(): void {
        if (this.items.length === 0) {
            return;
        }

        this.items = [];
        this.events.emit('cart:items-changed');
    }

    getCount(): number {
        return this.items.length;
    }

    getTotal(): number {
        return this.items.reduce((total, item) => total + (item.price ?? 0), 0);
    }
}
