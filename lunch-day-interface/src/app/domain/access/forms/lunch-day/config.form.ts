import { FormBuilder, FormGroup, Validators } from '@angular/forms'
import { BaseForm } from '@domain/base.form'

type Order = {
    quantity: number
}

export class OrderForm extends BaseForm<Order> {
    constructor(fb: FormBuilder) {
        super(fb)
    }

    protected createFormGroup(): FormGroup {
        return this.fb.nonNullable.group({
            quantity: [null, [Validators.required, Validators.min(1)]],
        })
    }
}
