import { Component, Input } from '@angular/core'
import { ServiceCard } from 'src/app/shared/interfaces/components/tool-card'

@Component({
    standalone: true,
    selector: 'service-card',
    templateUrl: './service-card.component.html',
    styleUrl: './service-card.component.sass',
    imports: [],
})
export class ServiceCardComponent {
    @Input() service: ServiceCard | null = null
}
