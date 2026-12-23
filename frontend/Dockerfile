# ---------- Build the React app ----------
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# API calls go to /api on the same origin; nginx forwards them to the backend
ENV VITE_API_URL=/api
RUN npm run build

# ---------- Serve it with nginx ----------
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
