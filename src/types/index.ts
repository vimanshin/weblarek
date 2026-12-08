export type ApiPostMethods = 'POST' | 'PUT' | 'DELETE';

export interface IApi {
    get<T extends object>(uri: string): Promise<T>;
    post<T extends object>(uri: string, data: object, method?: ApiPostMethods): Promise<T>;
}

export interface IProduct {
    id: string;
    description: string;
    image: string;
    title: string;
    category: string;
    price: number | null;
}

export type ProductId = Pick<IProduct, 'id'>;

export type TPayment = 'card' | 'cash';

export interface IBuyer {
    payment: TPayment | null;
    email: string;
    phone: string;
    address: string;
}

export type TBuyerErrors = Partial<Record<keyof IBuyer, string>>;

export interface ICatalogResponse {
    total: number;
    items: IProduct[];
}

export interface IOrderRequest extends Omit<IBuyer, 'payment'> {
    payment: TPayment;
    total: number;
    items: IProduct['id'][];
}

export interface IOrderResponse {
    id: string;
    total: number;
}

export type TCardData = Pick<IProduct, 'title'> & { price: string };
export type TCatalogCardData = TCardData & Pick<IProduct, 'image' | 'category'>;
export type TPreviewCardData = TCatalogCardData & Pick<IProduct, 'description'> & {
    buttonText: string;
    buttonDisabled: boolean;
};
export type TBasketCardData = TCardData & { index: number };

export interface IHeaderState {
    counter: number;
    status: string;
}

export interface IGalleryState {
    catalog: HTMLElement[];
}

export interface IBasketState {
    items: HTMLElement[];
    total: number;
    checkoutDisabled: boolean;
}

export interface IModalState {
    content: HTMLElement;
    pendingMessage: string;
    locked: boolean;
}

export interface IFormState {
    errors: string;
    valid: boolean;
}

export type TOrderFormData = IFormState & Pick<IBuyer, 'payment' | 'address'>;
export type TContactsFormData = IFormState & Pick<IBuyer, 'email' | 'phone'>;
