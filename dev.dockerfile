# Use an official Node runtime as the parent image
FROM node:22.16.0-bullseye AS base
WORKDIR /app
COPY package*.json ./
RUN npm install 

# Copy the rest of your app's source code from your host to your image filesystem
COPY . .

# Expose port DB_PORT from .env for the Node.js server
EXPOSE ${DB_PORT}

# Run 'npm start' in the container when it launches
CMD [ "npm", "run-script", "start:dev" ]