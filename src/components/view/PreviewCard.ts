import { Card } from './Card';
import { setCategory } from './setCategory';
import type { TPreviewAction, TPreviewCardData } from '../../types';
import { ensureElement } from '../../utils/utils';

const actionLabels = {
    buy: 'Купить',
    remove: 'Удалить из корзины',
    unavailable: 'Недоступно',
};

export class PreviewCard extends Card<TPreviewCardData> {
    private readonly imageElement: HTMLImageElement;
    private readonly categoryElement: HTMLElement;
    private readonly descriptionElement: HTMLElement;
    private readonly actionButton: HTMLButtonElement;

    constructor(container: HTMLElement, onClick: () => void) {
        super(container);
        this.imageElement = ensureElement<HTMLImageElement>('.card__image', container);
        this.categoryElement = ensureElement('.card__category', container);
        this.descriptionElement = ensureElement('.card__text', container);
        this.actionButton = ensureElement<HTMLButtonElement>('.card__button', container);
        this.actionButton.addEventListener('click', onClick);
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

    set action(value: TPreviewAction) {
        this.actionButton.textContent = actionLabels[value];
        this.actionButton.disabled = value === 'unavailable';
    }
}
