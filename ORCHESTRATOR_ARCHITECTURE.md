# Arquitectura con Orquestador - Lunch Day Alegra

## 🔄 Cambio Arquitectural: De Coreografía a Orquestación

### Antes: Coreografía de Eventos (Eliminada)
```
Manager → Kafka: order.requested
   ↓
Kitchen escucha → genera recetas → Kafka: ingredients.requested
   ↓
Warehouse escucha → reserva ingredientes → Kafka: ingredients.available
   ↓
Kitchen escucha → prepara platos → Kafka: order.completed
```

**Problemas:**
- ❌ Lógica distribuida (orderTracking en Kitchen)
- ❌ Difícil seguimiento del estado
- ❌ Sin compensaciones claras
- ❌ Acoplamiento implícito entre servicios

### Ahora: Orquestador Centralizado ✅
```
Manager → Kafka: order.requested
   ↓
ORCHESTRATOR recibe orden
   ↓
ORCHESTRATOR → Comando: prepare_recipes → Kitchen
   ↓ ← kitchen.prepared
ORCHESTRATOR → Comando: reserve_ingredients → Warehouse
   ↓ ← warehouse.reserved
ORCHESTRATOR → Evento: order.completed
```

**Ventajas:**
- ✅ Control centralizado del flujo
- ✅ Estado de saga persistido
- ✅ Compensaciones explícitas
- ✅ Fácil debugging y monitoreo

---

## 📊 Flujo Detallado

### Flujo Normal (Happy Path)

```mermaid
sequenceDiagram
    participant F as Frontend
    participant M as Manager
    participant O as Orchestrator
    participant K as Kitchen
    participant W as Warehouse
    participant H as History

    F->>M: POST /order {quantity: 3}
    M->>O: order.requested
    O->>O: Crea Saga (ORDER_RECEIVED)
    O->>H: order.updated (STARTED)
    
    O->>K: saga.kitchen.prepare
    O->>O: State: KITCHEN_PROCESSING
    K->>K: Genera 3 recetas aleatorias
    K->>H: plate.updated (x3)
    K->>O: saga.kitchen.prepared
    O->>O: State: KITCHEN_COMPLETED
    
    O->>W: saga.warehouse.reserve
    O->>O: State: WAREHOUSE_PROCESSING
    W->>W: Verifica stock
    W->>W: Compra ingredientes faltantes (con Circuit Breaker)
    W->>H: ingredients.purchased (si compró)
    W->>O: saga.warehouse.reserved
    O->>O: State: WAREHOUSE_COMPLETED
    
    O->>O: State: ORDER_COMPLETED ✅
    O->>H: saga.order.completed
    O->>H: order.updated (COMPLETED)
```

### Flujo con Fallo y Compensación

```mermaid
sequenceDiagram
    participant O as Orchestrator
    participant K as Kitchen
    participant W as Warehouse

    O->>K: saga.kitchen.prepare
    K->>O: saga.kitchen.prepared ✅
    O->>W: saga.warehouse.reserve
    W->>O: saga.warehouse.failed ❌
    
    O->>O: State: COMPENSATING
    O->>W: saga.warehouse.release
    O->>K: saga.kitchen.cancel
    O->>O: State: COMPENSATED
    O->>O: State: ORDER_FAILED ❌
```

---

## 🗂️ Estructura del Orquestador

```
orchestrator-service/
├── src/
│   ├── domain/
│   │   ├── saga-instance.ts          # Entidad de saga con estado
│   │   └── saga-repository.ts        # Interface del repositorio
│   │
│   ├── application/
│   │   └── saga-orchestrator.ts      # 🧠 LÓGICA DE ORQUESTACIÓN
│   │       ├── startSaga()
│   │       ├── handleRecipesPrepared()
│   │       ├── handleIngredientsReserved()
│   │       ├── handleFailure()
│   │       └── compensate()
│   │
│   ├── infrastructure/
│   │   ├── sagas/
│   │   │   └── saga-repository.memory.ts  # Almacenamiento en memoria
│   │   └── consumers/
│   │       └── saga.consumer.ts       # Escucha eventos de Kitchen/Warehouse
│   │
│   └── common/
│       ├── app/
│       │   ├── enums/
│       │   │   └── saga-state.ts      # Estados de la saga
│       │   └── constants/
│       │       └── topics.ts          # Topics de Kafka
│       └── libs/
│           └── kafka.client.ts        # Cliente Kafka singleton
│
├── docker/
│   └── dockerfile
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🎭 Estados de la Saga

```typescript
enum SagaState {
    ORDER_RECEIVED,           // ← Inicio
    KITCHEN_PROCESSING,       // Esperando Kitchen
    KITCHEN_COMPLETED,        // Kitchen OK
    KITCHEN_FAILED,           // Kitchen FALLÓ
    WAREHOUSE_PROCESSING,     // Esperando Warehouse
    WAREHOUSE_COMPLETED,      // Warehouse OK
    WAREHOUSE_FAILED,         // Warehouse FALLÓ
    ORDER_COMPLETED,          // ✅ ÉXITO TOTAL
    ORDER_FAILED,             // ❌ FALLO
    COMPENSATING,             // Ejecutando rollbacks
    COMPENSATED               // Compensación completa
}
```

---

## 🔧 Comandos vs Eventos

### Comandos (Imperativos)
Enviados **por el orquestador** hacia los servicios:

- `saga.kitchen.prepare` - "Kitchen, prepara estas recetas"
- `saga.warehouse.reserve` - "Warehouse, reserva estos ingredientes"
- `saga.warehouse.release` - "Warehouse, libera la reserva"
- `saga.kitchen.cancel` - "Kitchen, cancela la preparación"

### Eventos (Declarativos)
Enviados **por los servicios** hacia el orquestador:

- `saga.kitchen.prepared` - "Kitchen: Recetas listas"
- `saga.kitchen.failed` - "Kitchen: Falló la preparación"
- `saga.warehouse.reserved` - "Warehouse: Ingredientes reservados"
- `saga.warehouse.failed` - "Warehouse: Falló la reserva"

---

## 🛡️ Características Implementadas

### En Orchestrator Service
- ✅ Máquina de estados completa
- ✅ Persistencia de sagas en memoria
- ✅ Timeout de limpieza (60s después de completar)
- ✅ Compensaciones automáticas en fallo
- ✅ Tracking de progreso por saga

### En Kitchen Service
- ✅ Responde solo a comandos del orquestador
- ✅ No mantiene estado de órdenes (eliminado `orderTracking`)
- ✅ Genera recetas y responde atómicamente
- ✅ Manejo de errores con notificación al orquestador

### En Warehouse Service
- ✅ Responde solo a comandos del orquestador
- ✅ Circuit Breaker para Market API
- ✅ Retry con exponential backoff
- ✅ Reserva atómica de ingredientes
- ✅ Manejo de errores con notificación al orquestador

### En Manager Service
- ✅ Simplificado a solo entry point HTTP
- ✅ Publica orden y responde inmediatamente
- ✅ No maneja estados (delegado al orquestador)

---

## 🚀 Despliegue

```bash
# Construir todas las imágenes
docker-compose build

# Levantar servicios
docker-compose up -d

# Ver logs del orquestador
docker-compose logs -f orchestrator-service

# Orden de inicio:
# 1. redpanda-service (Kafka)
# 2. manager-service (API Gateway)
# 3. orchestrator-service (Coordinador)
# 4. kitchen-service + warehouse-service (Trabajadores)
# 5. history-service (Auditoría)
```

---

## 🧪 Ejemplo de Uso

```bash
# Enviar orden
curl -X POST http://localhost:3030/v1/api/order \
  -H "Content-Type: application/json" \
  -d '{"order_id": "ORD-001", "quantity": 2}'

# Respuesta inmediata:
{"status": "success"}

# El orquestador coordina el resto en segundo plano
```

---

## 📈 Monitoreo

El orquestador loguea cada transición de estado:

```
INFO: Starting saga for order ORD-001 with quantity 2
DEBUG: Saga saved: 123e4567-e89b-12d3-a456-426614174000 | State: ORDER_RECEIVED
DEBUG: Sending PREPARE_RECIPES command for saga 123e4567...
INFO: Recipes prepared for saga 123e4567
DEBUG: Saga saved: 123e4567-e89b-12d3-a456-426614174000 | State: KITCHEN_COMPLETED
DEBUG: Sending RESERVE_INGREDIENTS command for saga 123e4567...
INFO: Ingredients reserved for saga 123e4567
DEBUG: Saga saved: 123e4567-e89b-12d3-a456-426614174000 | State: WAREHOUSE_COMPLETED
INFO: Saga 123e4567 completed successfully
DEBUG: Cleaning up saga 123e4567
```

---

## 🔍 Comparación: Antes vs Ahora

| Aspecto | Coreografía (Antes) | Orquestador (Ahora) |
|---------|-------------------|---------------------|
| **Coordinación** | Distribuida entre servicios | Centralizada en Orchestrator |
| **Estado** | orderTracking en Kitchen | SagaInstance en Orchestrator |
| **Acoplamiento** | Implícito vía eventos | Explícito vía comandos |
| **Compensaciones** | Difíciles de implementar | Built-in en orquestador |
| **Debugging** | Seguir logs de múltiples servicios | Ver logs del orquestador |
| **Mantenibilidad** | Cambios afectan múltiples servicios | Cambios solo en orquestador |
| **Visibilidad** | ❌ Fragmentada | ✅ Centralizada |
| **Complejidad** | Distribuida | Centralizada |

---

## 📚 Referencias

- **Saga Pattern:** Transacciones distribuidas con compensación
- **Orchestrator Pattern:** Coordinación centralizada
- **Hexagonal Architecture:** Dominio → Aplicación → Infraestructura
- **SOLID Principles:** Single Responsibility, Dependency Inversion
- **Circuit Breaker:** Resiliencia en llamadas HTTP

---

**Conclusión:** El sistema ahora tiene un **punto de control centralizado** que facilita el mantenimiento, debugging y evolución del flujo de negocio.

