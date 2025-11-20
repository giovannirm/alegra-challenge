import { Component, Input, OnInit } from '@angular/core'
import { RouterLink, RouterLinkActive } from '@angular/router'
import { IImg } from '@shared/interfaces/components/img.dto'
import { IItem, IItemGroup } from '../sidebar/sidebar.component'
import { expandCollapse } from './animation'

@Component({
    selector: '[app-menu-item]',
    standalone: true,
    templateUrl: './menu-item.component.html',
    styleUrl: './menu-item.component.sass',
    imports: [ RouterLink, RouterLinkActive],
    animations: [expandCollapse],
})
export class MenuItemComponent implements OnInit {
    @Input() data!: IItem | IItemGroup
    isExpanded = true
    srcExpanded = '/icons/sidebar/expand_more.svg'

    ngOnInit() {
        if (this.isItemCollapsed(this.data)) this.isExpanded = false
    }

    isItemGroup(data: IItem | IItemGroup): data is IItemGroup {
        return (data as IItemGroup).items !== undefined
    }

    isItem(data: IItem | IItemGroup): data is IItem {
        return (data as IItem).visible !== undefined
    }

    isItemCollapsed(data: IItem | IItemGroup): boolean {
        return this.isItem(data) && (data as IItem).items !== undefined
    }

    toggleExpand() {
        this.isExpanded = !this.isExpanded
        this.srcExpanded = this.isExpanded ? '/icons/sidebar/expand_less.svg' : '/icons/sidebar/expand_more.svg'
    }

    getImgSrc(img: IImg, isActive: boolean): string {
        const basePath = '/icons/sidebar'
        return isActive ? `${basePath}/active/${img.src}.svg` : `${basePath}/${img.src}.svg`
    }
}
