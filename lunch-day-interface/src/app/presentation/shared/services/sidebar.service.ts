import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, fromEvent, Subscription } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class SidebarService implements OnDestroy {
    private static readonly BREAKPOINT = 768;
    private sidebarVisibilitySubject = new BehaviorSubject<boolean>(window.innerWidth >= SidebarService.BREAKPOINT);
    sidebarVisibility$ = this.sidebarVisibilitySubject.asObservable();

    private resizeSubscription: Subscription;

    constructor() {
        this.resizeSubscription = fromEvent(window, 'resize').subscribe(() => {
            const isVisible = window.innerWidth >= SidebarService.BREAKPOINT;
            this.sidebarVisibilitySubject.next(isVisible);
        });
    }

    toggleSidebar() {
        this.sidebarVisibilitySubject.next(!this.sidebarVisibilitySubject.value);
    }

    ngOnDestroy(): void {
        this.resizeSubscription.unsubscribe();
    }
}
