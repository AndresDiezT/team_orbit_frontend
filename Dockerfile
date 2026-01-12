# Image base of node
FROM node:20 AS build

# Working directory inside the container
WORKDIR /app

# Copy dependencies
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the project
COPY . .

# Build project Angular for production
RUN npm run build --configurations=production

# Stage 2 - Serve app with nginx server
FROM nginx:stable-alpine

# delete default configuration Nginx
RUN rm -rf /usr/share/nginx/html/*

# Copy application compiled from de last stage
COPY --from=build /app/dist/frontend /usr/share/nginx/html

# Copy custom nginx configuration file
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port (Angular use in default 80)
EXPOSE 80

# Command to execute app
CMD ["nginx", "-g", "daemon off;"]