import { Component } from '../base/Component';
import type { IEvents } from '../base/Events';
import { ensureElement } from '../../utils/utils';

export class Modal extends Component<{ content: HTMLElement }> {
    private readonly contentElement: HTMLElement;
    private readonly controls = document.createElement('fieldset');
    private readonly status = document.createElement('div');
    private readonly closeButton: HTMLButtonElement;

    constructor(container: HTMLElement, events: IEvents) {
        super(container);
        this.contentElement = ensureElement('.modal__content', container);
        // Fieldset блокирует и кнопки нового экрана, но не крестик снаружи.
        this.controls.style.display = 'contents';
        this.status.setAttribute('role', 'status');
        this.contentElement.append(this.status, this.controls);
        this.closeButton = ensureElement<HTMLButtonElement>('.modal__close', container);

        this.closeButton.addEventListener('click', () => events.emit('modal:close'));
        container.addEventListener('click', (event) => {
            if (event.target === container) events.emit('modal:close');
        });
    }

    set content(element: HTMLElement) {
        this.controls.replaceChildren(element);
    }

    set pendingMessage(message: string) {
        this.controls.disabled = message !== '';
        this.status.textContent = message;
    }

    open(): void {
        this.container.classList.add('modal_active');
    }

    close(): void {
        this.container.classList.remove('modal_active');
    }
}
