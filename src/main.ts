import './scss/styles.scss';
import { Api } from './components/base/Api';
import { EventEmitter } from './components/base/Events';
import { WebLarekApi } from './components/WebLarekApi';
import { Buyer } from './components/models/Buyer';
import { Cart } from './components/models/Cart';
import { Catalog } from './components/models/Catalog';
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
import type { IBuyer, IOrderRequest, ProductId } from './types';
import { API_URL, CDN_URL } from './utils/constants';
import { cloneTemplate, ensureElement } from './utils/utils';

const events = new EventEmitter();
const buyer = new Buyer(events);
const cart = new Cart(events);
const catalog = new Catalog(events);
const webLarekApi = new WebLarekApi(new Api(API_URL));

const orderForm = new OrderForm(cloneTemplate<HTMLFormElement>('#order'), events);
const contactsForm = new ContactsForm(cloneTemplate<HTMLFormElement>('#contacts'), events);
const header = new Header(ensureElement('.header'), events);
const basket = new Basket(cloneTemplate('#basket'), events);
const modal = new Modal(ensureElement('#modal-container'), events);
const gallery = new Gallery(ensureElement('.gallery'));

events.on('catalog:items-changed', () => {
    const cards = catalog.getItems().map(({ id, title, price, category, image }) => {
        const card = new CatalogCard(cloneTemplate('#card-catalog'), () => events.emit('product:select', { id }));
        return card.render({ title, price, category, image: CDN_URL + image });
    });
    gallery.render({ catalog: cards });
});

function openModal(content: HTMLElement): void {
    modal.render({ content });
    modal.open();
}

events.on('modal:close', () => modal.close());

events.on<ProductId>('product:select', ({ id }) => {
    const item = catalog.getItemById(id);
    if (item) catalog.setSelectedItem(item);
});

events.on('catalog:selection-changed', () => {
    const item = catalog.getSelectedItem();
    if (!item) return;
    const { id, title, price, category, image, description } = item;
    const action = price === null ? 'unavailable' : cart.hasItem(id) ? 'remove' : 'buy';
    const preview = new PreviewCard(cloneTemplate('#card-preview'), () => {
        if (action === 'remove') events.emit('preview:remove', { id });
        if (action === 'buy') events.emit('preview:buy', { id });
    });
    openModal(preview.render({ title, price, category, image: CDN_URL + image, description, action }));
});

events.on<ProductId>('preview:buy', ({ id }) => {
    const item = catalog.getItemById(id);
    if (submitting || !item || item.price === null) return;
    cart.addItem(item);
    modal.close();
});

events.on<ProductId>('preview:remove', ({ id }) => {
    if (submitting) return;
    cart.removeItem(id);
    modal.close();
});

events.on<ProductId>('basket:remove', ({ id }) => {
    if (!submitting) cart.removeItem(id);
});

function renderCart(): void {
    const rows = cart.getItems().map(({ id, title, price }, index) => {
        const card = new BasketCard(cloneTemplate('#card-basket'), () => events.emit('basket:remove', { id }));
        return card.render({ title, price, index: index + 1 });
    });
    header.render({ counter: cart.getCount() });
    basket.render({ items: rows, total: cart.getTotal() });
}

events.on('cart:items-changed', renderCart);
renderCart();
events.on('basket:open', () => openModal(basket.render()));

const success = new OrderSuccess(cloneTemplate('#success'), events);
let submitting = false;
let submitError = '';

function setSubmitting(value: boolean): void {
    submitting = value;
    const message = value ? 'Заказ отправляется…' : '';
    modal.pendingMessage = message;
    header.status = message;
}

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
        errors: [errors.email, errors.phone, submitError].filter(Boolean).join('. '),
        valid: !errors.email && !errors.phone,
    });
}

events.on<Partial<IBuyer>>('buyer:change', (field) => {
    if (!submitting) buyer.saveData(field);
});
events.on('buyer:data-changed', () => {
    submitError = '';
    renderForms();
});
events.on('order:start', () => {
    if (submitting || cart.getCount() === 0) return;
    renderForms();
    openModal(orderForm.render());
});
events.on('order:next', () => {
    const errors = buyer.validate();
    if (submitting || errors.payment || errors.address || cart.getCount() === 0) return;
    renderForms();
    openModal(contactsForm.render());
});

events.on('order:submit', async () => {
    if (submitting) return;
    const data = buyer.getData();
    if (data.payment === null || Object.keys(buyer.validate()).length || !cart.getCount()) return;

    const order: IOrderRequest = {
        ...data,
        payment: data.payment,
        items: cart.getItems().map(({ id }) => id),
        total: cart.getTotal(),
    };
    submitError = '';
    contactsForm.errors = '';
    setSubmitting(true);
    try {
        const response = await webLarekApi.submitOrder(order);
        cart.clear();
        buyer.clear();
        openModal(success.render({ total: response.total }));
    } catch (error) {
        const reason = typeof error === 'string' ? `: ${error}` : '';
        submitError = `Не удалось оформить заказ${reason}. Попробуйте ещё раз.`;
        contactsForm.errors = submitError;
        openModal(contactsForm.render());
    } finally {
        setSubmitting(false);
    }
});

webLarekApi.getCatalog()
    .then((response) => catalog.setItems(response.items))
    .catch((error) => console.error('[API] Не удалось загрузить каталог:', error));
