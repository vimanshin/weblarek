import { Form } from './Form';
import type { IEvents } from '../base/Events';
import type { IBuyer, TOrderFormData } from '../../types';
import { ensureElement } from '../../utils/utils';

export class OrderForm extends Form<TOrderFormData> {
    private readonly cardButton: HTMLButtonElement;
    private readonly cashButton: HTMLButtonElement;
    private readonly addressInput: HTMLInputElement;

    constructor(container: HTMLFormElement, events: IEvents) {
        super(container, events);
        this.cardButton = ensureElement<HTMLButtonElement>('button[name="card"]', container);
        this.cashButton = ensureElement<HTMLButtonElement>('button[name="cash"]', container);
        this.addressInput = ensureElement<HTMLInputElement>('input[name="address"]', container);

        this.cardButton.addEventListener('click', () => this.events.emit('buyer:change', { payment: 'card' }));
        this.cashButton.addEventListener('click', () => this.events.emit('buyer:change', { payment: 'cash' }));
        this.addressInput.addEventListener('input', () => this.events.emit('buyer:change', { address: this.addressInput.value }));
    }

    set payment(value: IBuyer['payment']) {
        this.cardButton.classList.toggle('button_alt-active', value === 'card');
        this.cashButton.classList.toggle('button_alt-active', value === 'cash');
    }

    set address(value: string) {
        this.addressInput.value = value;
    }

    protected onSubmit(): void {
        this.events.emit('order-form:submit');
    }
}
