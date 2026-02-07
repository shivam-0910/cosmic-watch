# Docker Deployment Guide

This guide explains how to deploy the Asteroid Explorer application using Docker.

## Prerequisites

- Docker installed (version 20.10 or higher)
- Docker Compose installed (version 1.29 or higher)

## Quick Start

### Using Docker Compose (Recommended)

1. Clone or navigate to the project directory:
```bash
cd asteroid-explorer
```

2. Build and run the application:
```bash
docker-compose up --build
```

The application will be available at `http://localhost:3000`

3. To run in the background:
```bash
docker-compose up -d --build
```

4. To stop the application:
```bash
docker-compose down
```

### Using Docker Directly

1. Build the Docker image:
```bash
docker build -t asteroid-explorer .
```

2. Run the container:
```bash
docker run -p 3000:3000 \
  -v $(pwd)/data:/app/data \
  --name asteroid-explorer \
  asteroid-explorer
```

3. Access the application at `http://localhost:3000`

## Features

- **Health Checks**: The container includes automatic health checks that verify the application is running correctly
- **Data Persistence**: User data is stored in the `/data` directory which is mounted as a volume
- **Automatic Restart**: The container will automatically restart if it crashes (unless-stopped policy)
- **Production Optimized**: Uses a multi-stage build to minimize image size

## Environment Variables

The application runs with the following default settings in Docker:

- `NODE_ENV=production`
- `NEXT_TELEMETRY_DISABLED=1`

## Logs

To view application logs:

```bash
# Using Docker Compose
docker-compose logs -f

# Using Docker directly
docker logs -f asteroid-explorer
```

## Volume Management

The application stores user data in `/data/users.json`. This directory is mounted as a volume in Docker Compose to persist data across container restarts.

If you need to clean up the data:

```bash
# Using Docker Compose
docker-compose down -v  # Removes volumes

# Using Docker directly
docker volume rm asteroid-explorer-data
```

## Troubleshooting

### Container exits immediately
Check the logs with:
```bash
docker-compose logs
```

### Port already in use
Change the port mapping in `docker-compose.yml`:
```yaml
ports:
  - "8000:3000"  # Maps container port 3000 to localhost port 8000
```

### Permissions issues
Ensure the `data` directory has proper permissions:
```bash
chmod 755 data
```

## Production Deployment

For production deployments:

1. Use a reverse proxy (nginx, traefik) for HTTPS and load balancing
2. Set up proper environment variables for any secrets
3. Use a managed container registry for image storage
4. Monitor container health and logs
5. Set up automated backups for the `/data` directory

Example production docker-compose.yml with nginx:

```yaml
version: '3.8'

services:
  asteroid-explorer:
    build:
      context: .
      dockerfile: Dockerfile
    restart: unless-stopped
    expose:
      - "3000"
    volumes:
      - ./data:/app/data
    networks:
      - app-network

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
    depends_on:
      - asteroid-explorer
    networks:
      - app-network

networks:
  app-network:
    driver: bridge
```

## Support

For issues or questions, refer to the main README or project documentation.
