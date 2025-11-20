import { Component } from '@angular/core'
import { Router } from '@angular/router'
import { LogotypeComponent } from '@presentation/atoms/logotype/logotype'
import { CoreRouteNames } from '@presentation/pages/core/core.routenames'
import { SidebarService } from '@presentation/shared/services/sidebar.service'
import { ButtonType } from '@shared/enums/button-type.enum'


@Component({
    standalone: true,
    selector: 'app-header',
    templateUrl: './header.component.html',
    styleUrl: './header.component.sass',
    imports: [LogotypeComponent],
})
export class HeaderComponent {
    readonly BUTTON_TYPE = ButtonType

    constructor(
        private router: Router,
        private sidebarService: SidebarService
    ) { }

    goToDashboard() {
        this.router.navigateByUrl(CoreRouteNames.dashboard.global)
    }

    toggleSidebar() {
        this.sidebarService.toggleSidebar()
    }
}
