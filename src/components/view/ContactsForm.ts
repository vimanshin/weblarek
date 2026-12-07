import { Form } from './Form';
import type { IEvents } from '../base/Events';
import type { TContactsFormData } from '../../types';
import { ensureElement } from '../../utils/utils';

export class ContactsForm extends Form<TContactsFormData> {
    private readonly emailInput: HTMLInputElement;
    private readonly phoneInput: HTMLInputElement;

    constructor(container: HTMLFormElement, events: IEvents) {
        super(container, events);
        this.emailInput = ensureElement<HTMLInputElement>('input[name="email"]', container);
        this.phoneInput = ensureElement<HTMLInputElement>('input[name="phone"]', container);

        this.emailInput.addEventListener('input', () => this.events.emit('buyer:change', { email: this.emailInput.value }));
        this.phoneInput.addEventListener('input', () => this.events.emit('buyer:change', { phone: this.phoneInput.value }));
    }

    set email(value: string) {
        this.emailInput.value = value;
    }

    set phone(value: string) {
        this.phoneInput.value = value;
    }

    protected onSubmit(): void {
        this.events.emit('order:submit');
    }
}
