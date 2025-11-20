import { SagaState } from '../common/app/enums/saga-state';

export interface Recipe {
    name: string;
    ingredients: { name: string; qty: number }[];
}

export interface PlateData {
    plateId: string;
    recipe: Recipe;
    status: string;
}

export class SagaInstance {
    public readonly sagaId: string;
    public readonly orderId: string;
    public readonly quantity: number;
    public state: SagaState;
    public readonly createdAt: string;
    public updatedAt: string;
    public completedAt?: string;
    public failedAt?: string;
    public error?: string;
    
    // Datos del flujo
    public recipes: Recipe[] = [];
    public plates: PlateData[] = [];
    public stockSnapshot?: Record<string, number>;
    
    // Tracking de progreso
    public recipesGenerated: number = 0;
    public platesCompleted: number = 0;
    public ingredientsReserved: boolean = false;

    constructor(sagaId: string, orderId: string, quantity: number) {
        this.sagaId = sagaId;
        this.orderId = orderId;
        this.quantity = quantity;
        this.state = SagaState.ORDER_RECEIVED;
        this.createdAt = new Date().toISOString();
        this.updatedAt = this.createdAt;
    }

    transitionTo(newState: SagaState): void {
        this.state = newState;
        this.updatedAt = new Date().toISOString();
        
        if (newState === SagaState.ORDER_COMPLETED) {
            this.completedAt = this.updatedAt;
        } else if (newState === SagaState.ORDER_FAILED) {
            this.failedAt = this.updatedAt;
        }
    }

    addRecipe(recipe: Recipe): void {
        this.recipes.push(recipe);
        this.recipesGenerated++;
    }

    addPlate(plateData: PlateData): void {
        this.plates.push(plateData);
        if (plateData.status === 'COMPLETED') {
            this.platesCompleted++;
        }
    }

    setStockSnapshot(snapshot: Record<string, number>): void {
        this.stockSnapshot = snapshot;
    }

    setError(error: string): void {
        this.error = error;
        this.transitionTo(SagaState.ORDER_FAILED);
    }

    isCompleted(): boolean {
        return this.platesCompleted >= this.quantity;
    }

    canCompensate(): boolean {
        return this.ingredientsReserved || this.recipesGenerated > 0;
    }
}

