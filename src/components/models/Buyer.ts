import type { IBuyer, TBuyerErrors } from '../../types';
import type { IEvents } from '../base/Events';

export class Buyer {
    private data: IBuyer = this.createInitialData();
    private readonly events: IEvents;

    constructor(events: IEvents) {
        this.events = events;
    }

    private createInitialData(): IBuyer {
        return {
            payment: null,
            email: '',
            phone: '',
            address: '',
        };
    }

    saveData(data: Partial<IBuyer>): void {
        const {
            payment = this.data.payment,
            email = this.data.email,
            phone = this.data.phone,
            address = this.data.address,
        } = data;

        if (payment === this.data.payment && email === this.data.email &&
            phone === this.data.phone && address === this.data.address) {
            return;
        }

        this.data = { payment, email, phone, address };
        this.events.emit('buyer:data-changed');
    }

    getData(): IBuyer {
        return { ...this.data };
    }

    clear(): void {
        this.saveData(this.createInitialData());
    }

    validate(): TBuyerErrors {
        const errors: TBuyerErrors = {};
        const { payment, email, phone, address } = this.data;

        if (payment !== 'card' && payment !== 'cash') {
            errors.payment = 'Выберите способ оплаты';
        }
        if (email.trim() === '') {
            errors.email = 'Укажите почту';
        }
        if (phone.trim() === '') {
            errors.phone = 'Укажите телефон';
        }
        if (address.trim() === '') {
            errors.address = 'Укажите адрес доставки';
        }

        return errors;
    }
}
