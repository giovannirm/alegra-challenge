export enum SagaState {
    // Orden recibida
    ORDER_RECEIVED = 'ORDER_RECEIVED',
    
    // Cocina procesando
    KITCHEN_PROCESSING = 'KITCHEN_PROCESSING',
    KITCHEN_COMPLETED = 'KITCHEN_COMPLETED',
    KITCHEN_FAILED = 'KITCHEN_FAILED',
    
    // Almacén procesando
    WAREHOUSE_PROCESSING = 'WAREHOUSE_PROCESSING',
    WAREHOUSE_COMPLETED = 'WAREHOUSE_COMPLETED',
    WAREHOUSE_FAILED = 'WAREHOUSE_FAILED',
    
    // Estados finales
    ORDER_COMPLETED = 'ORDER_COMPLETED',
    ORDER_FAILED = 'ORDER_FAILED',
    
    // Compensaciones
    COMPENSATING = 'COMPENSATING',
    COMPENSATED = 'COMPENSATED'
}

export enum SagaCommand {
    // Comandos a Kitchen
    PREPARE_RECIPES = 'saga.kitchen.prepare',
    
    // Comandos a Warehouse
    RESERVE_INGREDIENTS = 'saga.warehouse.reserve',
    
    // Comandos de compensación
    RELEASE_INGREDIENTS = 'saga.warehouse.release',
    CANCEL_PREPARATION = 'saga.kitchen.cancel'
}

export enum SagaEvent {
    // Respuestas de Kitchen
    RECIPES_PREPARED = 'saga.kitchen.prepared',
    RECIPES_FAILED = 'saga.kitchen.failed',
    
    // Respuestas de Warehouse
    INGREDIENTS_RESERVED = 'saga.warehouse.reserved',
    INGREDIENTS_FAILED = 'saga.warehouse.failed',
    
    // Eventos de orden
    ORDER_STARTED = 'saga.order.started',
    ORDER_COMPLETED = 'saga.order.completed',
    ORDER_FAILED = 'saga.order.failed'
}

