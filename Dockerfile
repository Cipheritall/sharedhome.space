FROM node:22-alpine AS build
WORKDIR /site
COPY . .
RUN node build.js

FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /site/dist /srv
