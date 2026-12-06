import { Component } from '../base/Component';
import type { IEvents } from '../base/Events';
import { ensureElement } from '../../utils/utils';

export class Header extends Component<{ counter: number }> {
    private readonly statusElement = document.createElement('span');
    private readonly basketButton: HTMLButtonElement;
    private readonly counterElement: HTMLElement;

    constructor(container: HTMLElement, events: IEvents) {
        super(container);
        this.basketButton = ensureElement<HTMLButtonElement>('.header__basket', container);
        this.counterElement = ensureElement<HTMLElement>('.header__basket-counter', container);

        this.statusElement.setAttribute('role', 'status');
        this.basketButton.before(this.statusElement);
        this.basketButton.addEventListener('click', () => {
            events.emit('basket:open');
        });
    }

    set status(message: string) {
        this.statusElement.textContent = message;
    }

    set counter(value: number) {
        this.counterElement.textContent = String(value);
    }
}
