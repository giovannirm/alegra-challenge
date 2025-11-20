import { Component, Input } from '@angular/core'
import { ILabel } from '@shared/interfaces/components/input.dto'

@Component({
    standalone: true,
    selector: 'app-label',
    templateUrl: './label.component.html',
    styleUrl: './label.component.sass',
    imports: [],
})
export class LabelComponent {
    @Input() label: ILabel | null = null
}
