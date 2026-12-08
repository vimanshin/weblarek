import { Component } from '../base/Component';
import type { IEvents } from '../base/Events';
import type { IBasketState } from '../../types';
import { ensureElement } from '../../utils/utils';

export class Basket extends Component<IBasketState> {
    private readonly list: HTMLUListElement;
    private readonly totalElement: HTMLElement;
    private readonly orderButton: HTMLButtonElement;

    constructor(container: HTMLElement, protected readonly events: IEvents) {
        super(container);
        this.list = ensureElement<HTMLUListElement>('.basket__list', container);
        this.totalElement = ensureElement('.basket__price', container);
        this.orderButton = ensureElement<HTMLButtonElement>('.basket__button', container);
        this.orderButton.addEventListener('click', () => this.events.emit('basket:checkout'));
    }

    set items(rows: HTMLElement[]) {
        this.list.replaceChildren(...rows);
    }

    set checkoutDisabled(value: boolean) {
        this.orderButton.disabled = value;
    }

    set total(value: number) {
        this.totalElement.textContent = `${value} синапсов`;
    }
}
