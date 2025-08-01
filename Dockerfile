# ┌──────────────────────────────────────────────────────────┐
# │    Dockerfile para Expo Web + React Native Web Build    │
# └──────────────────────────────────────────────────────────┘

# 1. Imagen base ligera de Node
FROM node:18-alpine AS builder

# 2. Directorio de trabajo
WORKDIR /app

# 3. Copia lockfile + package.json e instala dependencias idénticas
COPY package.json package-lock.json ./
RUN npm install --legacy-peer-deps

# 4. Copia todo el código
COPY . .

# 5. Construye la web (genera /app/web-build)
RUN npx expo export --platform web

# 6. Segunda etapa: runtime minimal
FROM node:18-alpine AS runner

WORKDIR /app

# 7. Instala serve para servir estático
RUN npm install -g serve

# 8. Copia solo la carpeta web-build desde builder
COPY --from=builder /app/web-build ./web-build

# 9. Expone el puerto en el que Railway inyectará $PORT
EXPOSE 3000

# 10. Arranca el servidor estático en $PORT
CMD ["sh", "-c", "serve -s web-build -l ${PORT:=3000}"]