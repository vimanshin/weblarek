import { Card } from './Card';
import { setCategory } from './setCategory';
import type { TCatalogCardData } from '../../types';
import { ensureElement } from '../../utils/utils';

export class CatalogCard extends Card<TCatalogCardData> {
    private readonly imageElement: HTMLImageElement;
    private readonly categoryElement: HTMLElement;

    constructor(container: HTMLElement, onClick: () => void) {
        super(container);
        this.imageElement = ensureElement<HTMLImageElement>('.card__image', container);
        this.categoryElement = ensureElement('.card__category', container);
        container.addEventListener('click', onClick);
    }

    set image(url: string) {
        this.setImage(this.imageElement, url);
    }

    set category(value: string) {
        setCategory(this.categoryElement, value);
    }
}
