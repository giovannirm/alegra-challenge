# History Service - Lunch Day Alegra

Este documento describe el **History Service**, responsable de almacenar y exponer en tiempo real el historial de pedidos e ingredientes disponibles en el sistema.

---

## Visión General

1. **Subscripción a eventos Kafka:**

   * Escucha los topics:
     - `order.updated` → historial de pedidos.
     - `plate.updated` → historial de platos.
     - `ingredients.purchased` → historial de compras.

2. **Almacenamiento en memoria:**

   * Utiliza un singleton (`HistorySingleton`) para persistir el historial en listas internas sin persistencia en base de datos.

3. **Exposición HTTP:**

   * Ofrece endpoints RESTful para consultar el historial actual de compras, pedidos y platos.

4. **(Opcional)**: Emisión de eventos WebSocket a futuro.

---

## Tecnologías

* **Runtime:** Node.js 22+
* **Lenguaje:** TypeScript puro
* **Servidor HTTP:** Express
* **WebSocket:** Socket.IO
* **Mensajería:** KafkaJS
* **Configuración:** dotenv (`.env`)
* **Contenedor:** Docker, Docker Compose

---

## Eventos Kafka

| Topic                   | Acción   | Payload                                                                                        | Descripción                                     |
|-----------------------|-----------|------------------------------------------------------------------------------------------------------|--------------------------------------------------|
| `order.updated`       | Suscribe  | `{ orderId: string; quantity: number; status: string; createdAt: string; ... }`                     | Pedido nuevo o actualizado por el Manager.       |
| `plate.updated`       | Suscribe  | `{ plateId: string; order: { ... }; recipe: { ... }; status: string; ... }`                         | Actualización de estado de plato.                |
| `ingredients.purchased` | Suscribe | `{ ingredient: string; sold: number; timestamp: string }`                                           | Compra realizada desde el Warehouse Service.     |

---

## Endpoints HTTP

| Ruta                         | Método | Descripción                                   | Respuesta                           |
|------------------------------|--------|-----------------------------------------------|-----------------------------------------|
| `/v1/api/history/orders`     | GET    | Devuelve el historial de pedidos.             | `IOrderHistory[]`                       |
| `/v1/api/history/purchases`  | GET    | Devuelve el historial de compras.             | `IPurchaseHistory[]`                    |
| `/v1/api/history/plates`     | GET    | Devuelve el historial de platos.              | `IPlateHistory[]`                       |

---

## Configuración y Ejecución

1. **Variables de entorno** (`.env`):

   ```ini
   BACKEND_URL="http://localhost"
   PORT=4025
   API_VERSION="v1/api"
   FRONTEND_URL="http://localhost:4300"
   NODE_OPTIONS="--max-old-space-size=1024"
   KAFKA_BROKER=localhost:9092
   KAFKA_CLIENT_ID="history-client"
   KAFKAJS_NO_PARTITIONER_WARNING=1
   GROUP_CONSUMER_ID="history-consumer"
   ```

2. **Instalar dependencias**:

   ```bash
   npm install
   ```

3. **Levantar en modo desarrollo**:

   ```bash
   npm run dev
   ```

4. **Construir y ejecutar en producción**:

   ```bash
   npm run build
   npm run prod
   ```

5. **Docker**:

   ```bash
   docker-compose up -d history-service
   ```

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

## Patrones implementados en el Dockerfile (Producción)

El Dockerfile de producción utiliza un enfoque **multistage** para optimizar tamaño, seguridad y tiempos de build:

1. **Base Stage** (`base`):

   * Usa `node:22.16-slim`.
   * Instala dependencias de sistema (`curl`, `tzdata`, `dumb-init`) y limpia cachés en una sola capa.
   * Configura timezone a UTC y crea un **usuario sin privilegios** (`nodejs`).
   * Copia `package*.json` y ejecuta `npm ci --omit=dev` para instalar sólo dependencias de producción.

2. **Build Stage** (`build`):

   * Hereda de `base`.
   * Instala dependencias de desarrollo y producción para build.
   * Copia el código fuente y ejecuta `npm run build`.

3. **Release Stage** (`release`):

   * Usa nuevamente `node:22.16-slim` con sólo `dumb-init` instalado.
   * Reproduce configuración de timezone y usuario no-root.
   * Copia únicamente `node_modules` desde `base` y `dist` desde `build`, así como el `package*.json` necesario.
   * Define `ENTRYPOINT` con `dumb-init` para manejo de PID 1 y señales.
   * Ejecuta la app bajo el usuario `nodejs` en modo producción.

Este patrón garantiza:

* **Seguridad:** no se ejecuta como root.
* **Tamaño reducido:** sólo se incluyen artefactos finales.
* **Velocidad de build:** use de cache eficiente en dependencias.
* **Claridad:** separación de responsabilidades en capas.

---

*El History Service forma parte de la arquitectura de Lunch Day Alegra y mantiene la trazabilidad de eventos para soporte y visualización en tiempo real.*
