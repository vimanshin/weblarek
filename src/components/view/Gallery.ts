import { Component } from '../base/Component';
import type { IGalleryState } from '../../types';

export class Gallery extends Component<IGalleryState> {
    constructor(container: HTMLElement) {
        super(container);
    }

    set catalog(cards: HTMLElement[]) {
        this.container.replaceChildren(...cards);
    }
}
