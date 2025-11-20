# Orchestrator Service

Servicio orquestador que implementa el patrón **Saga Orchestrator** para coordinar el flujo de órdenes en Lunch Day Alegra.

## Responsabilidad

Este servicio actúa como el **cerebro central** que coordina las transacciones distribuidas entre Kitchen Service y Warehouse Service.

## Patrón Saga Orchestrator

El orquestador mantiene el estado de cada transacción (saga) y coordina los pasos:

### Flujo Normal

```
1. ORDER_RECEIVED
   ↓ Comando: PREPARE_RECIPES → Kitchen
2. KITCHEN_PROCESSING
   ← Evento: RECIPES_PREPARED
3. KITCHEN_COMPLETED
   ↓ Comando: RESERVE_INGREDIENTS → Warehouse
4. WAREHOUSE_PROCESSING
   ← Evento: INGREDIENTS_RESERVED
5. WAREHOUSE_COMPLETED
   ↓
6. ORDER_COMPLETED ✅
```

### Flujo con Compensación

Si algún paso falla, el orquestador ejecuta compensaciones en orden inverso:

```
WAREHOUSE_FAILED
   ↓
COMPENSATING
   → RELEASE_INGREDIENTS (Warehouse)
   → CANCEL_PREPARATION (Kitchen)
   ↓
COMPENSATED
   ↓
ORDER_FAILED ❌
```

## Eventos de Entrada

- `order.requested` - Orden nueva del Manager Service

## Comandos Enviados

- `saga.kitchen.prepare` - Prepara recetas
- `saga.warehouse.reserve` - Reserva ingredientes
- `saga.warehouse.release` - Libera ingredientes (compensación)
- `saga.kitchen.cancel` - Cancela preparación (compensación)

## Eventos Recibidos

- `saga.kitchen.prepared` - Recetas listas
- `saga.kitchen.failed` - Fallo en cocina
- `saga.warehouse.reserved` - Ingredientes reservados
- `saga.warehouse.failed` - Fallo en almacén

## Eventos Publicados

- `saga.order.completed` - Orden completada exitosamente
- `saga.order.failed` - Orden fallida
- `order.updated` - Actualizaciones para History Service

## Arquitectura

```
domain/
├── saga-instance.ts       # Entidad de la saga
└── saga-repository.ts     # Interface del repositorio

application/
└── saga-orchestrator.ts   # Lógica de orquestación

infrastructure/
├── sagas/
│   └── saga-repository.memory.ts  # Implementación en memoria
└── consumers/
    └── saga.consumer.ts   # Consumidores de Kafka
```

## Stack Técnico

- Node.js 20
- TypeScript
- KafkaJS
- lunch-day-extension

## Ventajas del Patrón Orchestrator

✅ **Control Centralizado**: Toda la lógica de coordinación en un solo lugar
✅ **Visibilidad**: Fácil seguimiento del estado de cada transacción  
✅ **Compensaciones**: Manejo explícito de fallos y rollbacks
✅ **Mantenibilidad**: Cambios en el flujo solo afectan al orquestador  
✅ **Debugging**: Estado completo de cada saga almacenado

## Desventajas vs Coreografía

⚠️ **Acoplamiento**: Los servicios dependen del orquestador
⚠️ **Punto único de fallo**: Si el orquestador cae, el sistema se detiene
⚠️ **Performance**: Latencia adicional por el hop extra

