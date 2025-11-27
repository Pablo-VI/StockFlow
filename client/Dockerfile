# --- ETAPA 1: Construcción (Build) ---
FROM node:20-alpine as builder

WORKDIR /app

# Copiamos dependencias e instalamos
COPY package.json ./
RUN npm install

# Copiamos el código y construimos la app (crea la carpeta /dist)
COPY . .
RUN npm run build

# --- ETAPA 2: Producción (Nginx) ---
FROM nginx:alpine

# Copiamos la configuración de Nginx (que crearemos ahora)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copiamos los archivos construidos en la etapa anterior
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]