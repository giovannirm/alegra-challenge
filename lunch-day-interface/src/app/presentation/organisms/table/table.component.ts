import { Component, computed, Input, signal } from '@angular/core';

@Component({
    selector: 'app-table',
    templateUrl: './table.component.html',
    styleUrls: ['./table.component.sass'],
    standalone: true,
    imports: []
})
export class TableComponent {
    @Input() headers: string[] = [];
    @Input() data: (string | number)[][] = [];

    searchTerm = '';
    pageSize = 20;
    page = signal(0);

    filteredData = computed(() =>
        this.data.filter(row =>
            row.some(cell =>
                String(cell).toLowerCase().includes(this.searchTerm.toLowerCase())
            )
        )
    );

    paginatedData = () => {
        const start = this.page() * this.pageSize;
        return this.filteredData().slice(start, start + this.pageSize);
    };

    currentPage = () => this.page();

    totalPages = () =>
        Math.ceil(this.filteredData().length / this.pageSize);

    nextPage() {
        if (this.currentPage() + 1 < this.totalPages()) {
            this.page.set(this.page() + 1);
        }
    }

    prevPage() {
        if (this.currentPage() > 0) {
            this.page.set(this.page() - 1);
        }
    }
}
