export const TOPICS = {
    // Entrada del orquestador
    ORDER_REQUESTED: 'order.requested',
    
    // Comandos enviados por el orquestador
    SAGA_KITCHEN_PREPARE: 'saga.kitchen.prepare',
    SAGA_WAREHOUSE_RESERVE: 'saga.warehouse.reserve',
    
    // Respuestas recibidas por el orquestador
    SAGA_KITCHEN_PREPARED: 'saga.kitchen.prepared',
    SAGA_KITCHEN_FAILED: 'saga.kitchen.failed',
    SAGA_WAREHOUSE_RESERVED: 'saga.warehouse.reserved',
    SAGA_WAREHOUSE_FAILED: 'saga.warehouse.failed',
    
    // Eventos finales
    SAGA_ORDER_COMPLETED: 'saga.order.completed',
    SAGA_ORDER_FAILED: 'saga.order.failed',
    
    // Compensaciones
    SAGA_WAREHOUSE_RELEASE: 'saga.warehouse.release',
    SAGA_KITCHEN_CANCEL: 'saga.kitchen.cancel',
    
    // Para history service
    ORDER_UPDATED: 'order.updated',
    PLATE_UPDATED: 'plate.updated',
    INGREDIENTS_PURCHASED: 'ingredients.purchased'
};

