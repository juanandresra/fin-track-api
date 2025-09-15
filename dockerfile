######################################
# STAGE 1: DEVELOPMENT
# Prepara dependencias completas para desarrollo local y construcción
######################################
FROM node:22-alpine AS development

# Establece el directorio de trabajo en el contenedor
WORKDIR /usr/src/app

# Copia los archivos esenciales para la instalación de dependencias
COPY --chown=node:node package.json ./

# Instala TODAS las dependencias (incluidas las de desarrollo)
RUN yarn install

# Copia el resto del código fuente al contenedor
COPY --chown=node:node . .

# Usa el usuario node (ya incluido en la imagen base) para mayor seguridad
USER node

######################################
# STAGE 2: BUILD
# Genera Prisma Client y compila el proyecto con NestJS
######################################
FROM node:22-alpine AS build

# Necesario para algunas dependencias nativas en Alpine
RUN apk add --no-cache libc6-compat

WORKDIR /usr/src/app

# Copiamos manifest y lockfile
COPY --chown=node:node package.json yarn.lock ./

# Reutilizamos node_modules de development (ahorra tiempo)
COPY --from=development /usr/src/app/node_modules ./node_modules

# Copiamos todo el código fuente
COPY --chown=node:node . .

# Compilamos la app (NestJS -> dist/)
RUN yarn build

# --- Optimización: reconstruimos node_modules solo con dependencias de producción ---
RUN rm -rf node_modules \
    && yarn install --production --frozen-lockfile \
    && yarn cache clean

USER node

######################################
# STAGE 3: PRODUCTION
# Imagen final mínima, solo con lo necesario para correr la app
######################################
FROM node:22-alpine AS production

LABEL org.opencontainers.image.source="https://github.com/juanandresra/fin-track-api"
LABEL org.opencontainers.image.description="API para la plataforma FinTrack"
LABEL org.opencontainers.image.licenses="MIT"


# Establece el directorio de ejecución
WORKDIR /usr/src/app

# Copia node_modules, código compilado y package.json desde la etapa build
COPY --chown=node:node --from=build /usr/src/app/node_modules ./node_modules
COPY --chown=node:node --from=build /usr/src/app/dist ./dist
COPY --chown=node:node --from=build /usr/src/app/package.json ./package.json
USER node

# --- IMPORTANTE ---
# Ejecutamos migraciones + levantamos la app
# Nota: en entornos como Kubernetes conviene manejar migraciones en un InitContainer separado
CMD node dist/main.js
