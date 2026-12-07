import type { IProduct } from '../../types';
import type { IEvents } from '../base/Events';

export class Catalog {
    private items: IProduct[] = [];
    private selectedItem: IProduct | null = null;
    private readonly events: IEvents;

    constructor(events: IEvents) {
        this.events = events;
    }

    setItems(items: IProduct[]): void {
        this.items = [...items];
        this.events.emit('catalog:items-changed');
    }

    getItems(): IProduct[] {
        return [...this.items];
    }

    getItemById(id: string): IProduct | undefined {
        return this.items.find((product) => product.id === id);
    }

    setSelectedItem(item: IProduct): void {
        this.selectedItem = item;
        this.events.emit('catalog:selection-changed');
    }

    getSelectedItem(): IProduct | null {
        return this.selectedItem;
    }
}
