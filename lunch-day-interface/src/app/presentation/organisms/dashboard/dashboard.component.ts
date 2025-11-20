import { Component } from '@angular/core'
import { FormBuilder, ReactiveFormsModule } from '@angular/forms'
import { IOrder } from '@core/services/order/order.entity'
import { OrderRepository } from '@core/services/order/order.repository'
import { OrderForm } from '@domain/access/forms/lunch-day/config.form'
import { ButtonComponent } from '@presentation/atoms/button/button.component'
import { ServiceCardComponent } from '@presentation/atoms/service-card/service-card.component'
import { LabelInputComponent } from '@presentation/molecules/input-group/label-input/label-input.component'
import { ButtonType } from '@shared/enums/button-type.enum'
import { IButton } from '@shared/interfaces/components/button.dto'
import { ILabelInput } from '@shared/interfaces/components/input.dto'
import { lastValueFrom } from 'rxjs'
import { ServiceCard } from 'src/app/shared/interfaces/components/tool-card'
import { v4 as uuidv4 } from 'uuid'

@Component({
    standalone: true,
    selector: 'dashboard',
    templateUrl: './dashboard.component.html',
    styleUrl: './dashboard.component.sass',
    imports: [ReactiveFormsModule, ServiceCardComponent, ButtonComponent, LabelInputComponent],
})
export class DashboardComponent {
    service: ServiceCard | null = null
    loading: boolean = false

    INPUT_CONFIG: Record<'DISHES_QUANTITY', ILabelInput> = {
        DISHES_QUANTITY: {
            label: {
                label: 'Ingresa cantidad de platos',
                name: 'quantity',
                required: true,
            },
            input: {
                name: 'quantity',
                type: 'number',
                placeholder: 'Ejm: 1,3, 7',
            },
            error: false,
            readonly: false,
        },
    }


    BUTTON_CONFIG: Record<'ORDER_REQUEST', IButton> = {
        ORDER_REQUEST: {
            img: null,
            text: 'Solicitar Orden',
            type: ButtonType.Dark,
        },
    }

    protected orderForm: OrderForm

    constructor(
        private fb: FormBuilder,
        private orderRepository: OrderRepository,
    ) {
        this.service = this.initService()
        this.orderForm = new OrderForm(this.fb)
    }

    initService(): ServiceCard {
        return {
            img: {
                src: 'icons/services/lunch.svg',
                alt: 'placeholder',
            },
            title: 'Solicita una orden',
            description: 'Ingresa la cantidad de platos a preparar',
        }
    }

    async orderRequest() {
        if (this.orderForm.invalid || this.loading) return
        this.loading = true
        try {
            const { quantity } = this.orderForm.value
            const data: IOrder = {
                order_id: uuidv4(),
                quantity,
            }
            await lastValueFrom(this.orderRepository.orderRequest(data))

            alert('✅ Orden solicitada correctamente.');
        } catch (error) {
            console.error(error)
            alert('❌ Falló la solicitud de orden.');
        } finally {
            this.loading = false
        }
    }
}
