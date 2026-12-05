# Étape 1 : Build de l'application React
FROM node:20-alpine as build-stage

WORKDIR /app

# Installer les dépendances
COPY package*.json ./
RUN npm install

# Variables d'environnement pour le build
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

# Copier le code et builder
COPY . .
RUN npm run build

# Étape 2 : Serveur de production Nginx
FROM nginx:stable-alpine

# Copier le build vers le dossier Nginx
COPY --from=build-stage /app/dist /usr/share/nginx/html

# Copier la config Nginx personnalisée pour le routing React
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
