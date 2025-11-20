# Manager Service - Lunch Day Alegra

Este documento describe el **Manager Service**, que actúa como API Gateway y punto de entrada HTTP para el frontend, coordinando el flujo de pedidos en el sistema de microservicios.

Este servicio sigue una arquitectura de microservicios y está construido sobre una arquitectura en capas, separando claramente las responsabilidades entre las capas de dominio, aplicación, infraestructura y presentación. Esto favorece la escalabilidad, mantenibilidad y testabilidad del sistema.

---

## Visión General

El Manager Service recibe solicitudes del frontend, las valida y las publica como eventos en Kafka.

---

## Tecnologías

* **Runtime:** Node.js 22+ (Fetch global)
* **Lenguaje:** TypeScript puro
* **Servidor HTTP:** `lunch-day-extension` (AppServer)
* **Mensajería:** KafkaJS
* **Configuración:** dotenv (`.env`)
* **Contenedor:** Docker, Docker Compose

---

## Eventos Kafka

| Evento            | Dirección | Topic             | Payload                                                    |
| ----------------- | --------- | ----------------- | ---------------------------------------------------------- |
| `order.requested` | Publica   | `order.requested` | `{ orderId: string; quantity: number; timestamp: string }` |
| `order.updated`   | Publica   | `order.updated`   | `{ orderId: string; status: string; updatedAt: string }`   |

---

## Endpoints HTTP

### POST `/v1/api/orders`

* **Descripción:** Solicita la preparación de un número de platos.
* **Request Body:**

  ```json
  {
    "orderId": "<uuid>",
    "quantity": <number>,
  }
  ```
* **Acciones internas:**

  1. Publica el evento `order.requested` en Kafka.

* **Respuesta:**

  ```json
  {
    "status": "success",
  }
  ```
---

## 📂 Estructura del Proyecto

```
manager-service/
├── src/
│   ├── api/
│   │   └── modules/
│   │       ├── health/
│   │       └── manager/
│   │           ├── __tests__/
│   │           │   ├── manager.controller.spec.ts
│   │           │   └── manager.use.case.spec.ts
│   │           ├── application/
│   │           │   └── manager.use.case.ts
│   │           ├── domain/
│   │           │   ├── manager/
│   │           │   │   └── manager.repository.ts
│   │           │   └── order/
│   │           │       ├── order.entity.ts
│   │           │       └── order.value.ts
│   │           └── infrastructure/
│   │               ├── controllers/
│   │               │   └── manager.controller.ts
│   │               ├── repositories/
│   │               │   └── manager.repository.ts
│   │               └── router/
│   │                   └── manager.router.ts
│   └── common/
│       ├── app/
│       │   ├── constants/
│       │   │   ├── config.ts
│       │   │   └── consumer.ts
│       │   └── enums/
│       │       ├── config.ts
│       │       └── status.ts
│       └── libs/
│           └── kafka.client.ts
├── container.ts
├── index.ts
├── .env
├── jest.config.ts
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

## Configuración y Ejecución

1. **Variables de entorno** (archivo `.env`):

   ```ini
   BACKEND_URL="http://localhost"
   PORT=3035
   API_VERSION="v1/api"
   FRONTEND_URL="http://localhost:4300"
   NODE_OPTIONS="--max-old-space-size=1024"
   KAFKA_BROKER=localhost:9092
   KAFKA_CLIENT_ID="manager-client"
   KAFKAJS_NO_PARTITIONER_WARNING=1
   ```

2. **Instalar dependencias**:

   ```bash
   npm install
   ```

3. **Levantar en modo desarrollo**:

   ```bash
   npm run dev
   ```

   Escuchará en `http://localhost:3035/v1/api`.

4. **Construir y ejecutar en producción**:

   ```bash
   npm run build
   npm run prod
   ```

5. **Docker**:

   * `docker-compose up -d manager-service`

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

*Este README proporciona un punto de partida claro para desarrollar, desplegar y ejecutar el Manager Service en el ecosistema de microservicios de Lunch Day Alegra.*
