# 🚀 Lunch Day Extension

**Lunch Day Extension** es una librería interna que centraliza configuraciones, manejadores, logger y enrutadores comunes, lista para ser integrada en otros servicios Node.js.

> 📦 Este paquete está diseñado para ser empaquetado localmente y utilizado sin necesidad de ser publicado en un registry público como NPM.

---

## 🛠️ Configuración de `package.json`

Asegúrate de tener este contenido:

```json
{
  "name": "lunch-day-extension",
  "version": "1.0.0",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "private": true,
  "scripts": {
    "build": "tsc",
    "prepack": "npm run build"
  }
}
```

✅ **Notas**:
- `"private": true` evita que se publique por error.
- `prepack` asegura compilar antes de empaquetar.
- Exporta tu librería con un archivo `dist/index.js` generado.

Tu estructura de proyecto debería ser similar:

```
lunch-day-extension/
├── libs/
│   ├── config/
│   ├── handlers/
│   ├── logger/
│   └── server/
├── package.json
├── tsconfig.json
├── README.md
```

---

## 📦 Cómo Empaquetar

1. **Compila el proyecto**:

```bash
npm run build
```

2. **Empaqueta la librería**:

```bash
npm pack
```

Esto generará:

```
lunch-day-extension-1.0.0.tgz
```

---

## 🚀 Cómo Instalar en Otro Servicio

En tu servicio consumidor:

1. Copia el archivo `.tgz` o usa la ruta relativa.

2. Instala:

```bash
npm install /ruta/a/lunch-day-extension-1.0.0.tgz
```

Ejemplo si es una carpeta hermana:

```bash
npm install ../lunch-day-extension/lunch-day-extension-1.0.0.tgz
```

3. Importa en tu código:

```typescript
import { errorHandler, responseHandler } from 'lunch-day-extension/libs/handlers';
import { logger } from 'lunch-day-extension/libs/logger';
```

---

## 🔄 Actualizar la Librería

1. **Sube la versión**:

```bash
npm version patch
```

2. **Empaqueta otra vez**:

```bash
npm pack
```

3. **Actualiza la instalación en tu servicio**:

```bash
npm install /ruta/a/lunch-day-extension-1.0.1.tgz
```

✅ **Tip**: Para evitar conflictos, desinstala versiones antiguas antes:

```bash
npm uninstall lunch-day-extension
```

---

## 🧹 Buenas Prácticas

- Ignora archivos de build y paquetes en tu `.gitignore`:

```
dist/
*.tgz
```

- Asegúrate que tu `tsconfig.json` tenga:

```json
{
  "compilerOptions": {
    "declaration": true,
    "outDir": "./dist",
    "rootDir": "./libs",
    "moduleResolution": "node",
    "esModuleInterop": true,
    "module": "commonjs",
    "target": "ES2019"
  },
  "include": ["libs/**/*"]
}
```

Esto asegura que tengas los `.d.ts` (tipados) disponibles cuando otros servicios consuman tu paquete.

---

## 📚 Referencias

- [npm pack - documentación oficial](https://docs.npmjs.com/cli/v10/commands/npm-pack)
- [npm install - documentación oficial](https://docs.npmjs.com/cli/v10/commands/npm-install)
