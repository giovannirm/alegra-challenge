# Warehouse Service - Lunch Day Alegra

Este documento describe el **Warehouse Service**, encargado de gestionar el inventario de ingredientes, comprar faltantes en la plaza de mercado y notificar disponibilidad al Kitchen Service.

---

## Visión General

1. **Subscripción a eventos Kafka:**

   * Escucha el topic `ingredients.requested` (solicitudes de recetas) emitido por el Kitchen Service.
2. **Gestión de stock:**

   * Mantiene un inventario inicial de 5 unidades por ingrediente.
   * Reserva stock local cuando hay suficiente.
3. **Compra de faltantes:**

   * Si falta stock, invoca el endpoint externo `/api/farmers-market/buy?ingredient=...` con cabecera `x-api-key`.
   * Reintenta automáticamente hasta obtener cantidad vendida > 0 o error de autenticación.
4. **Emisión de eventos:**

   * Publica `ingredients.available` con snapshot actualizado de inventario y receta solicitada.
5. **Manejo de errores y retry:**

   * Retries con backoff en fallos de red o faltante de inventario.
   * Abortos limpios en errores de autenticación.

---

## Tecnologías

* **Runtime:** Node.js 22+
* **Lenguaje:** TypeScript puro
* **Mensajería:** KafkaJS
* **HTTP Client:** Fetch global (Node.js)
* **Configuración:** dotenv (`.env`)
* **Contenedor:** Docker, Docker Compose

---

## Eventos Kafka

| Topic                   | Acción   | Payload                                                                                                      | Descripción                                         |
| ----------------------- | -------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------- |
| `ingredients.requested`  | Suscribe  | `{ plate: IPlateUpdated; order: IOrderUpdated; requested_at: string; purchased_at: string \| null }`           | Pedido del Kitchen Service para reservar o comprar ingredientes.           |
| `ingredients.purchased`  | Publica   | `{ ingredient: string; sold: number; timestamp: string }`                                                      | Emitido tras comprar ingredientes a Farmers Market.                         |
| `ingredients.available`  | Publica   | `{ plate: IPlateUpdated; order: IOrderUpdated; requested_at: string; purchased_at: string; stockSnapshot: {} }`| Ingredientes disponibles, listos para ser usados en la cocina.             |


---

## Lógica Interna

1. **Inicialización:**

   * Conecta un `KafkaConsumer` al grupo `warehouse-group`.
   * Prepara un `KafkaProducer` singleton.

2. **Procesamiento de mensajes:**

   * Al recibir `ingredients.requested`:

     * Para cada ingrediente:

       * Si stock ≥ qty, lo reserva (decrementa).
       * Si stock < qty, pone stock a 0 y llama a `buyIngredient(ingredient)`.
     * Espera a todas las compras con `Promise.all`.
     * Construye `ingredients.available` con snapshot.
     * Publica el evento.

3. **Función `buyIngredient(ing)`**:

   * Construye URL con `URLSearchParams`.
   * Envía fetch con header `x-api-key`.
   * Maneja HTTP status 401/403 lanzando error.
   * En errores transitorios o faltante, reintenta con backoff.

4. **Graceful Shutdown:**

   * Captura señales `SIGINT`/`SIGTERM` y desconecta producer/consumer.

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

## Configuración y Ejecución

1. **Variables de entorno** (`.env`):

   ```ini
   BACKEND_URL="http://localhost"
   PORT=3095
   API_VERSION="v1/api"
   FRONTEND_URL="http://localhost:4300"
   NODE_OPTIONS="--max-old-space-size=1024"
   KAFKA_BROKER=localhost:9092
   KAFKA_CLIENT_ID="manager-client"
   KAFKAJS_NO_PARTITIONER_WARNING=1
   MARKET_API_URL="https://recruitment.alegra.com/api/farmers-market"
   GROUP_CONSUMER_ID="warehouse-consumer"
   ```

2. **Instalar dependencias**:

   ```bash
   npm install
   ```

3. **Levantar en modo desarrollo**:

   ```bash
   npm run dev
   ```

   * Procesa eventos en tiempo real.

4. **Construir y ejecutar en producción**:

   ```bash
   npm run build
   npm run prod
   ```

5. **Docker**:

   ```bash
   docker-compose up -d warehouse-service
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

*El Warehouse Service es clave para garantizar que el Kitchen Service reciba ingredientes completos y a tiempo.*
