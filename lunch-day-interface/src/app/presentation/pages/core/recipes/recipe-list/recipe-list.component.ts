import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { RecipeRepository } from '@core/services/recipe/recipe.repository';
import { Subject, takeUntil } from 'rxjs';
import { TableComponent } from "../../../../organisms/table/table.component";

@Component({
    standalone: true,
    selector: 'app-recipe',
    templateUrl: './recipe-list.component.html',
    styleUrl: './recipe-list.component.sass',
    imports: [TableComponent],
})
export class RecipeListComponent implements OnInit, OnDestroy {
    headers = ['Plato', 'Ingredientes'];
    data: string[][] = [];

    private destroy$ = new Subject<void>();

    constructor(
        private recipeRepository: RecipeRepository,        
        private cdr: ChangeDetectorRef
    ) { }

    ngOnInit() {
        this.initRecipes();
    }

    initRecipes() {
        this.recipeRepository.getRecipes()
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: ({ data }) => {
                    this.data = data.map(recipe => [
                        recipe.name,
                        recipe.ingredients.map(i => `${i.name} (${i.qty})`).join(', ')
                    ]);
                    this.cdr.detectChanges();
                },
                error: () => {
                    alert('❌ Falló la solicitud de recetas.');
                },
            });
    }

    ngOnDestroy() {
        this.destroy$.next();
        this.destroy$.complete();
    }
}
