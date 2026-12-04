import { Component } from '../base/Component';
import type { IEvents } from '../base/Events';
import { ensureElement } from '../../utils/utils';

export class Basket extends Component<{ items: HTMLElement[]; total: number }> {
    private readonly list: HTMLUListElement;
    private readonly totalElement: HTMLElement;
    private readonly orderButton: HTMLButtonElement;

    constructor(container: HTMLElement, events: IEvents) {
        super(container);
        this.list = ensureElement<HTMLUListElement>('.basket__list', container);
        this.totalElement = ensureElement('.basket__price', container);
        this.orderButton = ensureElement<HTMLButtonElement>('.basket__button', container);
        this.orderButton.addEventListener('click', () => events.emit('order:start'));
        this.items = [];
    }

    set items(rows: HTMLElement[]) {
        this.list.replaceChildren(...rows);
        this.orderButton.disabled = rows.length === 0;
    }

    set total(value: number) {
        this.totalElement.textContent = `${value} синапсов`;
    }
}
