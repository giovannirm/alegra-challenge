import { NgClass } from '@angular/common'
import { ChangeDetectorRef, Component } from '@angular/core'
import { RouterOutlet } from '@angular/router'
import { HeaderComponent } from '@presentation/organisms/header/header.component'
import { SidebarComponent } from '@presentation/organisms/sidebar/sidebar.component'
import { SidebarService } from '@presentation/shared/services/sidebar.service'
import { Subscription } from 'rxjs'

@Component({
    standalone: true,
    selector: 'app-layout-core',
    templateUrl: './layout-core.component.html',
    styleUrl: './layout-core.component.sass',
    imports: [RouterOutlet, HeaderComponent, SidebarComponent, NgClass],
})
export class LayoutCoreComponent {
    private subscription!: Subscription
    public isSidebarVisible = true

    constructor(
        private readonly sidebarService: SidebarService,
        private cdr: ChangeDetectorRef
    ) { }

    ngOnInit(): void {
        this.subscription = this.sidebarService.sidebarVisibility$.subscribe(isVisible => {
            this.isSidebarVisible = isVisible
            this.cdr.detectChanges()
        })
    }

    ngOnDestroy(): void {
        if (this.subscription) {
            this.subscription.unsubscribe()
        }
    }

    toggleSidebar(): void {
        this.sidebarService.toggleSidebar()
    }
}
