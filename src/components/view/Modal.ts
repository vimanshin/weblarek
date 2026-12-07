import { Component } from '../base/Component';
import type { IEvents } from '../base/Events';
import type { IModalState } from '../../types';
import { ensureElement } from '../../utils/utils';

export class Modal extends Component<IModalState> {
    private readonly contentElement: HTMLElement;
    private readonly controls = document.createElement('fieldset');
    private readonly status = document.createElement('div');
    private readonly closeButton: HTMLButtonElement;

    constructor(container: HTMLElement, protected readonly events: IEvents) {
        super(container);
        this.contentElement = ensureElement('.modal__content', container);
        // Fieldset блокирует и кнопки нового экрана, но не крестик снаружи.
        this.controls.classList.add('modal__controls');
        this.status.setAttribute('role', 'status');
        this.contentElement.append(this.status, this.controls);
        this.closeButton = ensureElement<HTMLButtonElement>('.modal__close', container);

        this.closeButton.addEventListener('click', () => this.events.emit('modal:close'));
        container.addEventListener('click', (event) => {
            if (event.target === container) this.events.emit('modal:close');
        });
    }

    set content(element: HTMLElement) {
        this.controls.replaceChildren(element);
    }

    set pendingMessage(message: string) {
        this.status.textContent = message;
    }

    set locked(value: boolean) {
        this.controls.disabled = value;
    }

    open(): void {
        this.container.classList.add('modal_active');
    }

    close(): void {
        this.container.classList.remove('modal_active');
    }
}
