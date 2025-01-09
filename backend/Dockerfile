# Base stage with common setup
FROM node:18 AS base
WORKDIR /app
COPY package*.json ./
RUN npm install

# Test stage
FROM base AS test
COPY . .
CMD ["npm", "test"]