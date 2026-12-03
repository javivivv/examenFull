# Frontend de GameGo (React + Vite) servido con Nginx.
# Se construye desde docker-compose.yml (carpeta backend/) con contexto en la raíz del proyecto.

# ---- Etapa 1: compilar la tienda ----
FROM node:22-alpine AS build
WORKDIR /app
# Primero solo las dependencias: si package.json no cambia, Docker reutiliza esta capa
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Vite "incrusta" la URL del gateway en el JavaScript al compilar
ARG VITE_API_URL=http://localhost:8080
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# ---- Etapa 2: servir los archivos estáticos ----
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
