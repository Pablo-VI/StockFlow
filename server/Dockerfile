# Usamos una imagen ligera de Node 20
FROM node:20-alpine

# Creamos la carpeta de trabajo dentro del contenedor
WORKDIR /app

# Copiamos los archivos de configuración
COPY package.json ./

# Instalamos las dependencias
RUN npm install

# Copiamos el resto del código (incluyendo la carpeta prisma)
COPY . .

# IMPORTANTE: Generamos el cliente de Prisma v7 explícitamente
# (Esto crea los archivos en src/generated/client)
RUN npx prisma generate

# Exponemos el puerto 3000
EXPOSE 3000

# Comando para arrancar el servidor
# Usamos 'tsx' directamente para producción simple
CMD ["npx", "tsx", "src/index.ts"]