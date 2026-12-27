FROM node:24-slim

# The development server. A production image comes before launch.
WORKDIR /app

# Copy the package lists first so Docker reuses this layer between code changes.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
