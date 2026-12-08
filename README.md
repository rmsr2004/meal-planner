# meal-planner

## Running with Docker

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and Docker Compose installed.

### Start the Application

The Docker setup is located in the `server/` directory and runs two services:
- **mongo**: MongoDB 8 (`localhost:27017`) with persistent storage (`mongo-data` volume).
- **server**: Node.js 22 backend (`http://localhost:3000`) running with `--watch` for live reload and automatic demo data seeding (`demo-data.js`).

1. Navigate to the `server` directory:

   ```bash
   cd server
   ```

2. Build and start the containers:

   ```bash
   docker compose up --build
   ```

   To run in the background (detached mode):

   ```bash
   docker compose up --build -d
   ```

3. Once running, the server is available at `http://localhost:3000`.

### Useful Commands

- **View logs** (when running in detached mode):

  ```bash
  docker compose logs -f
  ```

- **Stop the containers**:

  ```bash
  docker compose down
  ```

- **Stop the containers and remove the MongoDB data volume**:

  ```bash
  docker compose down -v
  ```
