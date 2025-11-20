# Kitchen Service - Lunch Day Alegra

Este documento describe el **Kitchen Service**, responsable de procesar las órdenes solicitadas, elegir las recetas y generar peticiones de ingredientes a la Warehouse Service.

---

## Visión General

1. **Suscripción a eventos:** Escucha el topic `order.requested` en Kafka.
2. **Selección de recetas:** Por cada cantidad solicitada, selecciona aleatoriamente una de las 6 recetas definidas.
3. **Emisión de peticiones:** Publica un evento `ingredients.requested` por cada plato con los detalles de la receta.
4. **Patrón de productor singleton:** Usa una sola instancia de Kafka Producer para optimizar rendimiento.

---

## Tecnologías

- **Runtime:** Node.js 22+
- **Lenguaje:** TypeScript puro
- **Mensajería:** KafkaJS
- **Configuración:** dotenv (`.env`)
- **Contenedor:** Docker, Docker Compose

---

## Eventos Kafka

| Topic                   | Dirección | Payload                                                                                      | Descripción                                                         |
| ----------------------- | --------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------- |
| `order.requested`       | Consume   | `{ orderId: string; quantity: number; createdAt: string }`                                   | Nueva orden llegada desde Manager Service.                          |
| `ingredients.available` | Consume   | `{ plate: Plate, order: Order, stockSnapshot: object }`                                      | Notificación desde Warehouse de que ingredientes están disponibles. |
| `ingredients.requested` | Publica   | `{ plate: Plate, order: Order, requested_at: string, purchased_at: string                    | null }`                                                             | Solicitud de ingredientes a la Warehouse Service. |
| `plate.updated`         | Publica   | `{ plateId: string, status: string, timestamps, order, recipe }`                             | Actualización del estado de un plato (requested, preparing, done).  |
| `order.updated`         | Publica   | `{ orderId: string, status: string, preparedAt: string, readyAt: string, quantity: number }` | Actualización del estado general de la orden.                       |

---

## Lógica Interna

1. **Inicialización:**

   - Se crea y conecta un `KafkaConsumer`.
   - Se obtiene un `KafkaProducer` singleton (lazy).

2. **Al recibir `order.requested`:**

   - Se actualiza el estado de la orden a `PREPARING`.
   - Se generan `quantity` platos aleatorios con recetas.
   - Por cada plato:
     - Se publica `plate.updated` (status: `REQUESTED`).
     - Se publica `ingredients.requested`.

3. **Al recibir `ingredients.available`:**

   - Se actualiza el plato a `PREPARING`, luego a `COMPLETED`.
   - Por cada cambio, se publica `plate.updated`.
   - Si todos los platos están listos, se publica `order.updated` (status: `COMPLETED`).

4. **Cierre controlado:**
   - Desconexión de consumer y producer con señales `SIGINT` y `SIGTERM`.

---

## Endpoints (Health & Debug)

> El Kitchen Service no expone endpoints HTTP para producción. Se recomienda habilitar al menos:

- **GET `/health`**

  - Estado básico de salud.
  - Responde `{
      "status": "success",
      "data": {
         "timestamp": "2025-06-10T05:53:27.967Z"
      }
   }`.

---

---

## 🎓 Testing (Jest)

### Ejecutar pruebas:

```bash
npm run test
```

Con cobertura:

```bash
npx jest --coverage
```

---

## Configuración y Ejecución

1. **Variables de entorno** (archivo `.env`):

   ```ini
   BACKEND_URL="http://localhost"
   PORT=3065
   API_VERSION="v1/api"
   FRONTEND_URL="http://localhost:4300"
   NODE_OPTIONS="--max-old-space-size=1024"
   KAFKA_BROKER=localhost:9092
   KAFKA_CLIENT_ID="kitchen-client"
   KAFKAJS_NO_PARTITIONER_WARNING=1
   GROUP_CONSUMER_ID="kitchen-consumer"
   ```

2. **Instalar dependencias**:

   ```bash
   npm install
   ```

3. **Levantar en desarrollo**:

   ```bash
   npm run dev
   ```

   - Conecta a Kafka y empieza a escuchar `order.requested`.

4. **Construir y ejecutar en producción**:

   ```bash
   npm run build
   npm run prod
   ```

5. **Uso de Docker**:

   - `docker-compose up -d kitchen-service`

---

## Patrones implementados en el Dockerfile (Producción)

El Dockerfile de producción utiliza un enfoque **multistage** para optimizar tamaño, seguridad y tiempos de build:

1. **Base Stage** (`base`):

   - Usa `node:22.16-slim`.
   - Instala dependencias de sistema (`curl`, `tzdata`, `dumb-init`) y limpia cachés en una sola capa.
   - Configura timezone a UTC y crea un **usuario sin privilegios** (`nodejs`).
   - Copia `package*.json` y ejecuta `npm ci --omit=dev` para instalar sólo dependencias de producción.

2. **Build Stage** (`build`):

   - Hereda de `base`.
   - Instala dependencias de desarrollo y producción para build.
   - Copia el código fuente y ejecuta `npm run build`.

3. **Release Stage** (`release`):

   - Usa nuevamente `node:22.16-slim` con sólo `dumb-init` instalado.
   - Reproduce configuración de timezone y usuario no-root.
   - Copia únicamente `node_modules` desde `base` y `dist` desde `build`, así como el `package*.json` necesario.
   - Define `ENTRYPOINT` con `dumb-init` para manejo de PID 1 y señales.
   - Ejecuta la app bajo el usuario `nodejs` en modo producción.

Este patrón garantiza:

- **Seguridad:** no se ejecuta como root.
- **Tamaño reducido:** sólo se incluyen artefactos finales.
- **Velocidad de build:** use de cache eficiente en dependencias.
- **Claridad:** separación de responsabilidades en capas.

---

_Este README proporciona la guía completa para el Kitchen Service, detallando su rol, configuración y despliegue._
