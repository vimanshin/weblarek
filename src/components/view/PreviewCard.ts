import { Card } from './Card';
import { setCategory } from './setCategory';
import type { TPreviewCardData } from '../../types';
import type { IEvents } from '../base/Events';
import { ensureElement } from '../../utils/utils';

export class PreviewCard extends Card<TPreviewCardData> {
    private readonly imageElement: HTMLImageElement;
    private readonly categoryElement: HTMLElement;
    private readonly descriptionElement: HTMLElement;
    private readonly actionButton: HTMLButtonElement;

    constructor(container: HTMLElement, protected readonly events: IEvents) {
        super(container);
        this.imageElement = ensureElement<HTMLImageElement>('.card__image', container);
        this.categoryElement = ensureElement('.card__category', container);
        this.descriptionElement = ensureElement('.card__text', container);
        this.actionButton = ensureElement<HTMLButtonElement>('.card__button', container);
        this.actionButton.addEventListener('click', () => this.events.emit('preview:action'));
    }

    set image(url: string) {
        this.setImage(this.imageElement, url);
    }

    set category(value: string) {
        setCategory(this.categoryElement, value);
    }

    set description(value: string) {
        this.descriptionElement.textContent = value;
    }

    set buttonText(value: string) {
        this.actionButton.textContent = value;
    }

    set buttonDisabled(value: boolean) {
        this.actionButton.disabled = value;
    }
}
