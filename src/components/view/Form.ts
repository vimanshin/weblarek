import { Component } from '../base/Component';
import type { IEvents } from '../base/Events';
import type { IFormState } from '../../types';
import { ensureElement } from '../../utils/utils';

export abstract class Form<T extends IFormState> extends Component<T> {
    private readonly submitButton: HTMLButtonElement;
    private readonly errorsElement: HTMLElement;

    protected constructor(container: HTMLFormElement, protected readonly events: IEvents) {
        super(container);
        this.submitButton = ensureElement<HTMLButtonElement>('button[type="submit"]', container);
        this.errorsElement = ensureElement('.form__errors', container);
        container.addEventListener('submit', (event) => {
            event.preventDefault();
            if (!this.submitButton.disabled) this.onSubmit();
        });
    }

    set errors(message: string) {
        this.errorsElement.textContent = message;
    }

    set valid(value: boolean) {
        this.submitButton.disabled = !value;
    }

    protected abstract onSubmit(): void;
}
