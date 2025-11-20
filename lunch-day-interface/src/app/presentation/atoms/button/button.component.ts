import { NgClass } from '@angular/common'
import { Component, Input } from '@angular/core'
import { ButtonType } from '@shared/enums/button-type.enum'
import { IButton } from '@shared/interfaces/components/button.dto'

@Component({
    standalone: true,
    selector: 'app-button',
    templateUrl: './button.component.html',
    styleUrl: './button.component.sass',
    imports: [NgClass],
})
export class ButtonComponent {
    @Input() button: IButton | null = null
    @Input() disabled?: boolean

    readonly ButtonType = ButtonType
}
