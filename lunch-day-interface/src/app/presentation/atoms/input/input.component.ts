import { NgClass } from '@angular/common';
import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { IInput } from '@shared/interfaces/components/input.dto';

@Component({
    standalone: true,
    selector: 'app-input',
    templateUrl: './input.component.html',
    styleUrl: './input.component.sass',
    imports: [NgClass],
})
export class InputComponent {
    @ViewChild('inputRef') inputRef!: ElementRef

    @Input() input: IInput | null = null
    @Input() error: boolean = false
    @Input() readonly: boolean = false

    @Output() emitValue = new EventEmitter<string>()
    @Output() emitFocus = new EventEmitter()
    @Output() emitClear = new EventEmitter()

    disabledHandleClear = false

    handleChange(event: Event) {
        if (!this.input) return
        const { value } = event.target as HTMLInputElement
        if (this.input.clear) this.disabledHandleClear = value.length !== 0
        this.input.value = value
        this.emitValue.emit(value)
    }

    handleFocus() {
        this.emitFocus.emit()
    }

    handleClear(event: Event) {
        event.stopPropagation()
        this.inputRef.nativeElement.value = ''
        this.disabledHandleClear = false
        this.emitValue.emit('')
        this.emitClear.emit()
    }
}
