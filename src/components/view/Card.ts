import { Component } from '../base/Component';
import type { TCardData } from '../../types';
import { ensureElement } from '../../utils/utils';

export abstract class Card<T extends TCardData> extends Component<T> {
    private readonly titleElement: HTMLElement;
    private readonly priceElement: HTMLElement;

    protected constructor(container: HTMLElement) {
        super(container);
        this.titleElement = ensureElement('.card__title', container);
        this.priceElement = ensureElement('.card__price', container);
    }

    set title(value: string) {
        this.titleElement.textContent = value;
    }

    set price(value: number | null) {
        this.priceElement.textContent = value === null ? 'Бесценно' : `${value} синапсов`;
    }
}
