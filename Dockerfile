# Stage 1: Build the frontend
FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Build with placeholder values that get replaced at container startup
ENV VITE_RAG_API_BASE_URL=__RUNTIME_API_BASE_URL__
ENV VITE_RAG_API_KEY=__RUNTIME_API_KEY__

RUN npm run build

# Stage 2: Serve with nginx
FROM nginx:alpine

# Remove default nginx config
RUN rm -f /etc/nginx/conf.d/default.conf

# Copy nginx template
COPY docker/nginx.conf /etc/nginx/templates/default.conf.template

# Copy built frontend
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy entrypoint script
COPY docker/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

# Default env vars (override at runtime)
ENV API_BASE_URL=""
ENV API_KEY=""
ENV API_BACKEND_URL=https://speaksai.dostcaraga.ph

EXPOSE 80

ENTRYPOINT ["/entrypoint.sh"]
