export class Validators {
    static isValidOrderId(orderId: any): boolean {
        return typeof orderId === 'string' && orderId.trim().length > 0;
    }

    static isValidQuantity(quantity: any): boolean {
        return typeof quantity === 'number' && quantity > 0 && Number.isInteger(quantity);
    }

    static isValidOrder(order: any): { valid: boolean; errors: string[] } {
        const errors: string[] = [];

        if (!this.isValidOrderId(order?.order_id)) {
            errors.push('order_id must be a non-empty string');
        }

        if (!this.isValidQuantity(order?.quantity)) {
            errors.push('quantity must be a positive integer');
        }

        return {
            valid: errors.length === 0,
            errors,
        };
    }
}

