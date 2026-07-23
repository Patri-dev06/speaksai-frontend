#!/bin/sh
set -e

# Replace placeholder env vars in the built JS files at runtime
# Vite bakes VITE_* vars at build time — this injects them at container start

API_BASE_URL="${API_BASE_URL:-}"
API_KEY="${API_KEY:-}"

# Replace placeholders in all JS files
find /usr/share/nginx/html/assets -name "*.js" -exec sed -i \
  -e "s|__RUNTIME_API_BASE_URL__|${API_BASE_URL}|g" \
  -e "s|__RUNTIME_API_KEY__|${API_KEY}|g" \
  {} +

# Replace the backend URL placeholder in nginx config
envsubst '${API_BACKEND_URL}' < /etc/nginx/templates/default.conf.template > /etc/nginx/conf.d/default.conf

# Start nginx
exec nginx -g "daemon off;"
