# Microservicios de Lunch Day Alegra - Arquitectura Orquestada

Este documento describe cada uno de los microservicios que componen la arquitectura basada en Kafka de Lunch Day Alegra, utilizando el **Patrón Saga Orchestrator**.

---

## 🧠 Arquitectura: Saga Orchestrator Pattern

El sistema utiliza un **orquestador centralizado** que coordina las transacciones distribuidas entre los servicios.

```
Frontend → Manager Service → Orchestrator Service
                                    ↓
                              [Coordina Saga]
                              ↙           ↘
                    Kitchen Service    Warehouse Service
                              ↘           ↙
                            [Responden con éxito/fallo]
                                    ↓
                            History Service
```

---

## 1. Manager Service (API Gateway)
**Responsabilidad:** Punto de entrada HTTP. Recibe órdenes del frontend y las publica al orquestador.

**Stack:** Node.js, TypeScript, `lunch-day-extension`, KafkaJS

**Eventos Kafka:**
- **Publica:** `order.requested` → Al orquestador

**Endpoints HTTP:**
- **POST `/v1/api/order`**
  - Recibe: `{ order_id, quantity }`
  - Publica orden al orquestador y responde inmediatamente

---

## 2. Orchestrator Service ⭐ (NUEVO)
**Responsabilidad:** **Cerebro central** que coordina el flujo completo de cada orden mediante Saga Pattern.

**Stack:** Node.js, TypeScript, KafkaJS

**Flujo de Coordinación:**
```
1. Recibe ORDER_REQUESTED
2. Envía PREPARE_RECIPES → Kitchen
3. Espera RECIPES_PREPARED
4. Envía RESERVE_INGREDIENTS → Warehouse
5. Espera INGREDIENTS_RESERVED
6. Publica ORDER_COMPLETED ✅
```

**Comandos Enviados:**
- `saga.kitchen.prepare` → Kitchen
- `saga.warehouse.reserve` → Warehouse
- `saga.warehouse.release` → Compensación
- `saga.kitchen.cancel` → Compensación

**Eventos Recibidos:**
- `saga.kitchen.prepared` ← Kitchen
- `saga.kitchen.failed` ← Kitchen
- `saga.warehouse.reserved` ← Warehouse
- `saga.warehouse.failed` ← Warehouse

**Eventos Publicados:**
- `saga.order.completed` → Éxito total
- `saga.order.failed` → Fallo con compensación
- `order.updated` → Para History Service

**Estados de Saga:**
- ORDER_RECEIVED
- KITCHEN_PROCESSING → KITCHEN_COMPLETED
- WAREHOUSE_PROCESSING → WAREHOUSE_COMPLETED
- ORDER_COMPLETED / ORDER_FAILED
- COMPENSATING → COMPENSATED

---

## 3. Kitchen Service
**Responsabilidad:** Responder a comandos del orquestador para generar recetas y platos.

**Stack:** Node.js, TypeScript, KafkaJS

**Comandos que Escucha:**
- `saga.kitchen.prepare` ← Del orquestador
- `saga.kitchen.cancel` ← Compensación

**Eventos que Publica:**
- `saga.kitchen.prepared` → Al orquestador (éxito)
- `saga.kitchen.failed` → Al orquestador (fallo)
- `plate.updated` → Para History Service

**Lógica:**
1. Recibe comando PREPARE_RECIPES con `{ sagaId, orderId, quantity }`
2. Genera recetas aleatorias
3. Crea platos por cada receta
4. Responde al orquestador con las recetas y platos

---

## 4. Warehouse Service
**Responsabilidad:** Responder a comandos del orquestador para reservar ingredientes.

**Stack:** Node.js, TypeScript, KafkaJS

**Comandos que Escucha:**
- `saga.warehouse.reserve` ← Del orquestador
- `saga.warehouse.release` ← Compensación

**Eventos que Publica:**
- `saga.warehouse.reserved` → Al orquestador (éxito)
- `saga.warehouse.failed` → Al orquestador (fallo)
- `ingredients.purchased` → Para History Service

**Lógica:**
1. Recibe comando RESERVE_INGREDIENTS con recetas
2. Verifica stock de cada ingrediente
3. Compra faltantes al Market API (con Circuit Breaker)
4. Responde al orquestador con snapshot de stock

**Características:**
- ✅ Circuit Breaker para llamadas HTTP externas
- ✅ Retry con exponential backoff
- ✅ Inventario gestionado por InventoryService

---

## 5. History Service
**Responsabilidad:** Almacenar historial de órdenes, platos y compras.

**Stack:** Node.js, TypeScript, KafkaJS

**Eventos que Escucha:**
- `order.updated`
- `plate.updated`
- `ingredients.purchased`

**Endpoints HTTP:**
- **GET `/history/purchases`** → Compras de ingredientes
- **GET `/history/orders`** → Historial de órdenes
- **GET `/history/plates`** → Historial de platos

**Patrón:** Singleton con HistoryService interno

---

## 🎯 Ventajas del Patrón Orchestrator

✅ **Control Centralizado:** Toda la lógica de flujo en un lugar  
✅ **Visibilidad:** Estado completo de cada transacción  
✅ **Compensaciones:** Manejo explícito de rollbacks  
✅ **Debugging:** Fácil seguimiento de fallos  
✅ **Mantenibilidad:** Cambios de flujo solo en el orquestador

---

## 📦 Stack Técnico Global

- **Runtime:** Node.js 20
- **Language:** TypeScript
- **Message Broker:** Kafka (RedPanda)
- **Patterns:** Saga Orchestrator, Circuit Breaker, SOLID, Hexagonal Architecture
- **Custom Library:** `lunch-day-extension`

---

*Cada servicio cuenta con su propio `Dockerfile` y se orquesta en `docker-compose.yml` junto al broker Kafka.*
