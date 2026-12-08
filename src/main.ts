import './scss/styles.scss';
import { Api } from './components/base/Api';
import { EventEmitter } from './components/base/Events';
import { WebLarekApi } from './components/WebLarekApi';
import { Buyer } from './components/models/Buyer';
import { Cart } from './components/models/Cart';
import { Catalog } from './components/models/Catalog';
import { OrderSubmission } from './components/models/OrderSubmission';
import { Basket } from './components/view/Basket';
import { BasketCard } from './components/view/BasketCard';
import { CatalogCard } from './components/view/CatalogCard';
import { ContactsForm } from './components/view/ContactsForm';
import { Gallery } from './components/view/Gallery';
import { Header } from './components/view/Header';
import { Modal } from './components/view/Modal';
import { OrderForm } from './components/view/OrderForm';
import { OrderSuccess } from './components/view/OrderSuccess';
import { PreviewCard } from './components/view/PreviewCard';
import type { IBuyer, IOrderRequest, ProductId, TBuyerErrors } from './types';
import { API_URL, CDN_URL } from './utils/constants';
import { cloneTemplate, ensureElement } from './utils/utils';

const events = new EventEmitter();
const buyer = new Buyer(events);
const cart = new Cart(events);
const catalog = new Catalog(events);
const submission = new OrderSubmission(events);
const api = new Api(API_URL);
const webLarekApi = new WebLarekApi(api);

const orderForm = new OrderForm(cloneTemplate<HTMLFormElement>('#order'), events);
const contactsForm = new ContactsForm(cloneTemplate<HTMLFormElement>('#contacts'), events);
const header = new Header(ensureElement('.header'), events);
const basket = new Basket(cloneTemplate('#basket'), events);
const modal = new Modal(ensureElement('#modal-container'), events);
const gallery = new Gallery(ensureElement('.gallery'));
const preview = new PreviewCard(cloneTemplate('#card-preview'), events);
const success = new OrderSuccess(cloneTemplate('#success'), events);

function formatPrice(price: number | null): string {
    return price === null ? 'Бесценно' : `${price} синапсов`;
}

events.on('catalog:items-changed', () => {
    const cards = catalog.getItems().map(({ id, title, price, category, image }) => {
        const card = new CatalogCard(cloneTemplate('#card-catalog'), () => events.emit('product:select', { id }));
        return card.render({ title, price: formatPrice(price), category, image: CDN_URL + image });
    });
    gallery.render({ catalog: cards });
});

function openModal(content: HTMLElement): void {
    modal.render({ content });
    modal.open();
}

events.on('modal:close', () => modal.close());
events.on('success:close', () => modal.close());

events.on<ProductId>('product:select', ({ id }) => {
    const item = catalog.getItemById(id);
    if (item) catalog.setSelectedItem(item);
});

events.on('catalog:selection-changed', () => {
    const item = catalog.getSelectedItem();
    if (!item) return;
    const { id, title, price, category, image, description } = item;
    const buttonText = price === null ? 'Недоступно' : cart.hasItem(id) ? 'Удалить из корзины' : 'Купить';
    openModal(preview.render({
        title, price: formatPrice(price), category, image: CDN_URL + image, description, buttonText, buttonDisabled: price === null,
    }));
});

events.on('preview:action', () => {
    const item = catalog.getSelectedItem();
    if (submission.isPending() || !item || item.price === null) return;
    if (cart.hasItem(item.id)) cart.removeItem(item.id);
    else cart.addItem(item);
    modal.close();
});

events.on<ProductId>('basket-card:action', ({ id }) => {
    if (!submission.isPending()) cart.removeItem(id);
});

function renderCart(): void {
    const rows = cart.getItems().map(({ id, title, price }, index) => {
        const card = new BasketCard(cloneTemplate('#card-basket'), () => events.emit('basket-card:action', { id }));
        return card.render({ title, price: formatPrice(price), index: index + 1 });
    });
    const count = cart.getCount();
    header.render({ counter: count });
    basket.render({ items: rows, total: cart.getTotal(), checkoutDisabled: count === 0 });
}

events.on('cart:items-changed', renderCart);
renderCart();
events.on('basket:open', () => openModal(basket.render()));

function contactsErrors(errors: TBuyerErrors): string {
    return [errors.email, errors.phone, submission.getError()].filter(Boolean).join('. ');
}

events.on('submission:changed', () => {
    const locked = submission.isPending();
    const message = locked ? 'Заказ отправляется…' : '';
    modal.render({ pendingMessage: message, locked });
    header.render({ status: message });
    contactsForm.render({ errors: contactsErrors(buyer.validate()) });
});

function renderForms(): void {
    const { payment, address, email, phone } = buyer.getData();
    const errors = buyer.validate();
    orderForm.render({
        payment, address,
        errors: [errors.payment, errors.address].filter(Boolean).join('. '),
        valid: !errors.payment && !errors.address,
    });
    contactsForm.render({
        email, phone,
        errors: contactsErrors(errors),
        valid: !errors.email && !errors.phone,
    });
}

events.on<Partial<IBuyer>>('buyer:change', (field) => {
    if (!submission.isPending()) buyer.saveData(field);
});
events.on('buyer:data-changed', () => {
    submission.clearError();
    renderForms();
});
renderForms();

events.on('basket:checkout', () => {
    if (submission.isPending() || cart.getCount() === 0) return;
    openModal(orderForm.render());
});
events.on('order-form:submit', () => {
    const errors = buyer.validate();
    if (submission.isPending() || errors.payment || errors.address || cart.getCount() === 0) return;
    openModal(contactsForm.render());
});

events.on('order:submit', async () => {
    if (submission.isPending()) return;
    const data = buyer.getData();
    if (data.payment === null || Object.keys(buyer.validate()).length || !cart.getCount()) return;

    const order: IOrderRequest = {
        ...data,
        payment: data.payment,
        items: cart.getItems().map(({ id }) => id),
        total: cart.getTotal(),
    };
    submission.start();
    try {
        const response = await webLarekApi.submitOrder(order);
        submission.finish();
        cart.clear();
        buyer.clear();
        openModal(success.render({ total: response.total }));
    } catch (error) {
        const reason = typeof error === 'string' ? `: ${error}` : '';
        submission.finish(`Не удалось оформить заказ${reason}. Попробуйте ещё раз.`);
    }
});

webLarekApi.getCatalog()
    .then((response) => catalog.setItems(response.items))
    .catch((error) => console.error('[API] Не удалось загрузить каталог:', error));
