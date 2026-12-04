import { categoryMap } from '../../utils/constants';

export function setCategory(element: HTMLElement, category: string): void {
    element.textContent = category;
    for (const [name, modifier] of Object.entries(categoryMap)) {
        element.classList.toggle(modifier, name === category);
    }
}
