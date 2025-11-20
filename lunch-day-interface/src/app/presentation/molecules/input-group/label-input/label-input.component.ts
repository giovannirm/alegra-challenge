import { NgIf } from '@angular/common'
import { Component, Input, forwardRef } from '@angular/core'
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms'
import { InputComponent } from '@presentation/atoms/input/input.component'
import { LabelComponent } from '@presentation/atoms/label/label.component'
import { IInputValue, ILabelInput } from '@shared/interfaces/components/input.dto'

@Component({
    standalone: true,
    selector: 'label-input',
    templateUrl: './label-input.component.html',
    styleUrl: './label-input.component.sass',
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => LabelInputComponent),
            multi: true,
        },
    ],
    imports: [LabelComponent, InputComponent, NgIf],
})
export class LabelInputComponent implements ControlValueAccessor {
    @Input() config: ILabelInput | null = null
    @Input() error: boolean = false

    // Propiedades de la clase
    private onChange: (value: IInputValue) => void = () => {}
    private onTouched: () => void = () => {}

    // Este método se llama cuando se cambia el valor del input
    handleChange(value: IInputValue) {
        if (!this.config) return
        let newValue: IInputValue = value
        this.onChange(newValue)
    }

    // Este método se llama cuando el input pierde el foco
    handleFocus() {
        this.onTouched()
    }

    // Este método se llama cuando se envía un valor por defecto
    writeValue(value: IInputValue): void {
        if (!this.config) return
        let newValue: IInputValue = value
        this.config.input.value = newValue
    }

    registerOnChange(fn: () => void): void {
        this.onChange = fn
    }

    registerOnTouched(fn: () => void): void {
        this.onTouched = fn
    }

    // Este método se llama para habilitar o deshabilitar el input
    setDisabledState(isDisabled: boolean): void {
        if (!this.config) return
        this.config.readonly = isDisabled
    }
}
