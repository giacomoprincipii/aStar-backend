# AStar-backend

- [Introduction](#introduction)
- [System Overview](#system-overview)
- [User Roles and Permissions](#user-roles-and-permissions)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [Functional Specifications](#functional-specifications)
- [Installation and Configuration](#installation-and-configuration)
- [API Reference](#api-reference)
- [Testing](#testing)

## Introduction
AStar-backend is a backend application designed to manage the creation, modification and optimal pathfinding of spatial grids. The platform enables users to store grid configurations, track version history, and handle update workflows through a credit-based system.

## System Overview
The system supports the following core capabilities:
- grid creation and credit management: authenticated users can create new spatial grids by spending credits, while administrators retain the ability to recharge user balances;
- grid visualization and version history: users can retrieve their personal grids, inspect full revision histories, and compute optimal paths across both personal and shared grids;
- crowdsourced updates and request workflows: grid owners can modify their own configurations immediately. Instead, when a user attempts to update a grid created by someone else, the system generates a pending modification request that the original owner can later approve or reject.

## User Roles and Permissions
Access to the APIs is managed through JSON Web Token authentication, dividing users into unauthenticated guests and authenticated accounts with distinct privilege levels:
- unauthenticated users: can authenticate into the system via the login route to obtain a valid session token.
- authenticated users (standard role): once logged in, users are granted the following permissions:
	- grid creation: create new spatial grids using their available credit balance;
	- direct and crowdsourced editing: immediately update their own grids, or submit modification requests to propose changes to grids owned by other users;
	- request management: view incoming update requests on their personal grids and choose to approve or reject them;
	- visualization and history: retrieve all personal grids along with the complete version history of each grid;
	- pathfinding: compute the optimal path on both personal grids and grids created by other users.
- authenticated users (admin role): inherit all permissions assigned to standard authenticated users, with the additional administrative privilege of recharging the credit balance of any user account.

## System Architecture
The application is built using a layered architecture to ensure a clear separation of concerns, modularity, and code maintainability. Specifically, the project adopts the Controller-Service-Repository pattern supported by Data Access Objects (DAOs). In specific:
- Controller layer: handles incoming HTTP requests, extracts parameters and payloads, and returns responses to the client.
- Service layer: Encapsulates the core business logic, coordinating workflows such as credit deduction, pathfinding execution, and grid update approvals;
- Repository Layer: Acts as an abstraction over the data layer, mediating between the business logic and the underlying database queries;
- Data Access Object (DAO) layer: Positioned beneath the repository layer, DAOs isolate direct database operations and persistence logic from the rest of the application components.
 
To enhance code reusability, scalability, and request processing, the system incorporates the following design patterns:
- Chain of Responsibility: implemented through Express middlewares to sequentially process incoming requests. Each middleware handles a specific task, such as JWT authentication, role verification, and input validation—before passing control to the controller;
- Singleton: used across the system, such as the database connection and components, to guarantee that only a single instance exists throughout the application lifecycle, preventing resource duplication.
To see how these components interact during execution, refer to the sequence diagrams below, which illustrate the workflow for each route exposed by the system:

`POST /users/login`

![sequence-diagram-login-route](/readme-content/Sequence%20Diagram%20-%20Login%20Route.png)

`PATCH /users/recharge`

![sequence-diagram-recharge-route](/readme-content/Sequence%20Diagram%20-%20Recharge%20Route.png)

`POST /grids`

![sequence-diagram-create-route](/readme-content/Sequence%20Diagram%20-%20Create%20Route.png)

`GET /grids`

![sequence-diagram-view-route](/readme-content/Sequence%20Diagram%20-%20View%20Route.png)

`GET /grids/:id/status`

![sequence-diagram-status-route](/readme-content/Sequence%20Diagram%20-%20Status%20Route.png)

`GET /grids/:id/history`

![sequence-diagram-status-route](/readme-content/Sequence%20Diagram%20-%20History%20Route.png)

`GET /grids/:id/requests`

![sequence-diagram-view-requests-route](/readme-content/Sequence%20Diagram%20-%20View%20Requests%20Route.png)

`GET /grids/:id/solve`

![sequence-diagram-solve-route](/readme-content/Sequence%20Diagram%20-%20Solve%20Route.png)

`PATCH /grids/:id`

![sequence-diagram-update-route](/readme-content/Sequence%20Diagram%20-%20Update%20Route.png)

`PATCH /requests/:id/approve`

![sequence-diagram-approve-route](/readme-content/Sequence%20Diagram%20-%20Approve%20Route.png)

## Tecnology Stack
The application is developed in TypeScript to ensure static type safety and improved code maintainability. The project relies on the following core libraries, frameworks, and tools:
- Express: a minimalist web framework used to build the RESTful API server, define routing structures, and manage HTTP middleware pipelines;
- astar-typescript: a dedicated pathfinding library integrated to execute the A* algorithm on spatial grids and compute optimal routes;
- Sequelize: a promise-based Node.js ORM (Object-Relational Mapper) utilized to define database models and perform safe, structured queries;
- jsonwebtoken (JWT): used to generate, sign, and verify authentication tokens, securing protected endpoints and managing user sessions;
- Zod: a schema declaration and validation library employed to validate incoming request payloads and query parameters;
- PostgreSQL: a relational database management system used for reliable persistence of user accounts, credit balances, grid configurations, version histories, and update requests;
- Jest: a testing framework used to write and run unit tests for core business logic and utility functions.

## Functional Specifications
This section outlines the core functional requirements, domain business rules, input validation policies, and error handling mechanisms governing the AStar-backend platform.

### Functional Requirements
- authentication and token management: All protected APIs require a valid JWT signed with the RS256 algorithm. Tokens store only essential user metadata, specifically, the user ID and role;
- grid lifecycle: authenticated users can create 2D grid models identified by UUIDs, retrieve their personal models, inspect historical revisions (optionally filtered by date range), and check whether a grid has pending modification requests;
- crowdsourced grid updates: users can propose cell modifications (toggling values between 0 and 1) on any grid. Updates submitted by the grid owner take effect immediately, whereas updates proposed by other users are saved as pending requests for the owner to review and approve or reject;
- pathfinding execution: users can execute the A* algorithm on any grid by providing start and goal coordinates, receiving the optimal path, total path cost, and execution time;
- credit administration: users hold a credit balance stored in the database. Administrators can recharge any user's balance by specifying their email address and the new credit amount.

### Business Logic
- grid creation cost: creating a new grid deducts 0.025 credits per cell. If the user's balance is insufficient, the creation is rejected;
- pathfinding execution cost: running the A* solver on a grid charges the exact same fee as grid creation (0.025 credits per cell);
- grid modification cost: requesting a grid update deducts 0.35 credits for each cell included in the modification list. The fee is charged upfront to the requester; if funds are insufficient, the request is denied;
- insufficient credit handling: if an authenticated user runs out of credits, subsequent protected requests are rejected with a 401 unauthorized status.

### Use Cases
![use-case-diagram](/readme-content/Use%20Case%20Diagram.png)

The diagram above models the following system use cases across different user roles:
- login: authenticates credentials and issues a signed JWT token for accessing other APIs;
- create grid: creates and stores a new 2D grid model after verifying and deducting the required credit cost;
- view grids: retrieves all grid models created by the currently logged-in user;
- update grid: directly modifies cell values on a grid owned by the requesting user, generating a new version;
- view grid's history: lists all past versions for a specific grid, with optional date filtering;
- find path: computes the optimal path and total weight cost between a start and goal coordinate on a given grid;
- view grid's status: checks whether a specific grid currently has any pending modification requests;
- view pending requests: retrieves all incoming update requests awaiting review for a grid owned by the user;
- create request: submits a modification proposal for a grid created by another user;
- approve/reject request: allows the grid creator to accept (applying the changes) or decline a pending modification request;
- recharge credits: enables administrators to add credits to any user's account.

### Validation Rules
Incoming request bodies and query parameters are strictly validated using Zod schemas before reaching the controller layer:
- authentication and Recharge: emails must follow a valid format. Passwords must be at least 8 characters long and include at least one lowercase letter, one uppercase letter, one digit, and one special symbol [! $ % & @ #]. Credit values must be non-negative numbers;
- grid matrix: the matrix must be a non-empty 2D rectangular array (all rows must have equal length, at least 1×1) containing exclusively binary values (0 or 1);
- grid updates: the modifies field must be a non-empty array of coordinate pairs [x, y], where both x and y are non-negative integers;
- pathfinding: both start and goal must be strict objects containing non-negative integer x and y coordinates;
- history filtering: Optional after and before query parameters must be valid date strings, and after cannot chronologically exceed before;
- request approval: the payload must strictly contain a boolean approve field, where true accepts the modification request and false rejects it.

### Error Handling
The system implements a centralized Express error-handling middleware that intercepts exceptions and returns standardized JSON error responses:
- `400` Bad Request: triggered by Zod schema validation failures, malformed JSON payloads, or invalid business input;
- `401` Unauthorized: returned when a JWT is missing, invalid, expired, or when the user has exhausted their credit balance;
- `403` Forbidden: Returned when an authenticated user attempts to perform a restricted action without the required permissions—such as a non-admin trying to recharge credits, or a user attempting to approve or reject a modification request for a grid they do not own;
`404` Not Found: Returned when the requested resource (such as a user account, grid model, or modification request) does not exist in the database;
- `500` Internal Server Error: acts as a fallback for unexpected runtime or database exceptions, logging the error details server-side while returning a generic message to the client.

## Installation and Configuration
To clone, configure, and run the AStar-backend application locally using Docker, follow the steps below.

1. Clone the Repository
   Clone the project repository to your local machine via CLI:

   ```bash
   git clone https://github.com
   cd aStar-backend
   ```

2. Generate RSA Keys for JWT (RS256)
   The authentication system uses asymmetric RSA keys. First, generate the private key using `ssh-keygen`:

   ```bash
   ssh-keygen -t rsa -b 4096 -m PEM -f jwtRS256.key
   ```

   Next, install OpenSSL (if not already available) and extract the corresponding public key in PEM format:

   ```bash
   openssl rsa -in jwtRS256.key -pubout -outform PEM -out jwtRS256.key.pub
   ```

3. Configure Environment Variables
   Create a `.env` file in the root directory of the project and populate it with the required database configuration and the RSA keys generated in the previous step:

   ```bash
   PORT=3000

   POSTGRES_DB=astar
   POSTGRES_PORT=5432
   POSTGRES_USER=postgres
   POSTGRES_PASSWORD=postgres

   PRIVATE_KEY="<your_private_key>"
   PUBLIC_KEY="<your_public_key>"
   ```

4. Build and Run with Docker
   Ensure Docker is installed and running on your system, then build and start the containers:

   ```bash
   docker compose up --build
   ```

5. Verify the Installation
   Once the containers are up, verify that the server is running properly by querying the health-check API:

   ```bash
   curl http://localhost:3000/health
   ```

   If the server responds successfully, the application is ready to use.

## API Reference
The APIs offered by the backend are:

| Route | HTTP Method | Role | Description |
| - | - | - | - |
| `/health` | `GET` | Unauthenticated user | Checks whether the server is running properly. |
| `/users/login` | `POST` | Unauthenticated user | Authenticates a user and returns a JWT token. |
| `/users/recharge` | `PATCH` | Authenticated admin | Recharges a user's credit balance. |
| `/grids` | `POST` | Authenticated user | Creates a new grid. |
| `/grids` | `GET` | Authenticated user | Returns all grids created by the logged-in user. |
| `/grids/:id/status` | `GET` | Authenticated user | Checks whether a grid has any pending update requests. |
| `/grids/:id/history` | `GET` | Authenticated user | Retrieves all historical versions of a specific grid. |
| `/grids/:id/requests` | `GET` | Authenticated user | Retrieves all pending update requests for a specific grid. |
| `/grids/:id/solve` | `GET` | Authenticated user | Finds the optimal path for a given grid. |
| `/grids/:id` | `PATCH` | Authenticated user | Creates a grid update request, or applies changes immediately if the user is the creator. |
| `/requests/:id/approve` | `PATCH` | Authenticated user | Accepts or rejects a pending update request (only if the user is the grid creator). |

Below is a detailed breakdown of each API, including required headers, parameters, request payloads, and expected JSON responses.


### `GET /health`
Checks whether the backend server is up and running properly. This public API does not require authentication.

Request
- Method: `GET`
- Route: `/health`
- Headers:
  - `Content-Type: application/json`
- Query Parameters: None
- Body: None

Response
```json
{
    "message": "server is healthy."
}
```

### `POST /users/login`
Authenticates a user using their email and password, returning a signed `RS256` JWT token required for accessing protected APIs.

Request
- Method: `POST`
- Route: `/users/login`
- Headers:
  - `Content-Type: application/json`
- Query Parameters: None
- Body:
  ```json
  {
      "email": "dmeakes2@dailymail.co.uk",
      "password": "xF6%S##!f@"
  }
  ```

Response
```json
"eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjUxYWEwZmViLTMyMGEtNDQ2OC1hYWU3LThjMTA5YTBlODViYiIsImlzQWRtaW4iOmZhbHNlLCJpYXQiOjE3OTcyOTY5NjgsImV4cCI6MTc5NzMwMDU2OH0.ANctJpkIBk5l7Np6IdXSnDI1sRZGP2PdnJRdRuXlEnfn2TQ5vgtjGQNPJX_XYjr2q860KOjdm9uCm3WJrmgXlHTJd1Nx4uuBvfAdiz4WbCq_Tp7rWgRIjmMgibiOVSRoRdEbO5EhJptyZLSukE_LBWazfrmofgMRl9Xwh0i_DZ7atkjrviKpp0g8Ms1RptA-rLFZZQwNPVdynwr1hRnUwRVtFxq4PTMd9fvf7cYoJ9asNIbL4ufXsUpy3Fy290rSrE5VSm59TWhyyluQR-SPWpFIP3rrxM7sDLcXCFYJEWjA01tUkFAWGU8iiPNpVoVp0vgTeh_Ntwlpx9O8YAq3aQ4kM4sEIUXh_CJPe83czV1mV_L7nnxDUfNUNW22_6NK1rgORzDaZKV7ZiODPEKcuCNsKo9jXN1OlPMtR0MO5r2CPj4diBvAd2LadAxjIOqXacIntDzCcytXCiywCjAMWg_TMwt8YVj-4v6NnfXaTOeLV66jc_qXYJBg3tylGsNkAb8LqO5XaF4IUocizayqnAzTcHC2fOGaELOxMI4-M-aF0UyLDVN4EnXXLDCsTAtqfLQpI-hpe9KZ3q7EK1YzYbcLhkMxW0a2jfXnu6DPFsWSN9JWJyhrYgHbuKafOVOV489WoY4byztg0irvHzpVxoco5raLlsyqDI5jaG3CoI8"
```

### `PATCH /users/recharge`
Recharges the credit balance of a specific user account. This API is restricted to authenticated administrators.

Request
- Method: `PATCH`
- Route: `/users/recharge`
- Headers:
  - `Content-Type: application/json`
  - `Authorization: Bearer <token>`
- Query Parameters: None
- Body:
  ```json
  {
    "email": "esagg8@usnews.com",
    "credit": 10
  }
  ```

Response
```json
{
    "message": "credits added"
}
```

### `POST /grids`
Creates a new 2D grid model and deducts 0.025 credits per cell from the authenticated user's balance.

Request
- Method: `POST`
- Route: `/grids`
- Headers:
  - `Content-Type: application/json`
  - `Authorization: Bearer <token>`
- Query Parameters: None
- Body:
  ```json
  {
  "matrix": [
      [ 0, 0, 0, 0, 0, 0, 0, 0 ],
      [ 0, 0, 0, 0, 0, 0, 0, 1 ],
      [ 0, 0, 1, 1, 0, 1, 1, 0 ],
      [ 0, 0, 1, 0, 0, 0, 1, 0 ],
      [ 0, 0, 0, 0, 0, 0, 1, 0 ],
      [ 1, 1, 1, 0, 1, 0, 1, 0 ],
      [ 0, 0, 0, 0, 1, 0, 1, 0 ],
      [ 0, 0, 1, 0, 0, 0, 0, 0 ]
    ]
  }
  ```

Response
```json
{
  "id": "9a7046f2-f453-4056-bc90-b3da9065c55f",
  "size": [ 8, 8 ],
  "instance": {
    "grid": {
      "matrix": [
        [ 0, 0, 0, 0, 0, 0, 0, 0 ],
        [ 0, 0, 0, 0, 0, 0, 0, 1 ],
        [ 0, 0, 1, 1, 0, 1, 1, 0 ],
        [ 0, 0, 1, 0, 0, 0, 1, 0 ],
        [ 0, 0, 0, 0, 0, 0, 1, 0 ],
        [ 1, 1, 1, 0, 1, 0, 1, 0 ],
        [ 0, 0, 0, 0, 1, 0, 1, 0 ],
        [ 0, 0, 1, 0, 0, 0, 0, 0 ]
      ]
    }
  },
  "user_id": "51aa0feb-320a-4468-aae7-8c109a0e85bb"
}
```

### `GET /grids`
Retrieves all grid models created by the currently authenticated user.

Request
- Method: `GET`
- Route: `/grids`
- Headers:
  - `Content-Type: application/json`
  - `Authorization: Bearer <token>`
- Query Parameters: None
- Body: None

Response
```json
[
  {
    "id": "96d351a9-8b9a-427e-8e2a-84ffba10e296",
    "size": [ 8, 9 ],
    "instance": {
      "grid": {
        "matrix": [
          [ 1, 1, 0, 0, 0, 0, 1, 1 ],
          [ 0, 1, 1, 1, 0, 1, 1, 0 ],
          [ 0, 0, 1, 1, 0, 1, 0, 1 ],
          [ 1, 1, 0, 0, 0, 0, 0, 1 ],
          [ 0, 0, 0, 1, 0, 0, 0, 0 ],
          [ 0, 1, 1, 0, 0, 1, 0, 0 ],
          [ 0, 0, 0, 0, 1, 1, 1, 0 ],
          [ 0, 1, 1, 1, 0, 1, 0, 0 ],
          [ 1, 0, 1, 0, 1, 0, 0, 0 ]
        ]
      }
    },
    "user_id": "51aa0feb-320a-4468-aae7-8c109a0e85bb"
  },
  {
    "id": "029b6e32-43c3-401e-ae6e-f6a46abd9223",
    "size": [ 10, 1 ],
    "instance": {
      "grid": {
        "matrix": [
          [ 0, 0, 1, 0, 1, 1, 1, 1, 1, 0 ]
        ]
      }
    },
    "user_id": "51aa0feb-320a-4468-aae7-8c109a0e85bb"
  },
  {
    "id": "9a7046f2-f453-4056-bc90-b3da9065c55f",
    "size": [ 8, 8 ],
    "instance": {
      "grid": {
        "matrix": [
          [ 0, 0, 0, 0, 0, 0, 0, 0 ],
          [ 0, 0, 0, 0, 0, 0, 0, 1 ],
          [ 0, 0, 1, 1, 0, 1, 1, 0 ],
          [ 0, 0, 1, 0, 0, 0, 1, 0 ],
          [ 0, 0, 0, 0, 0, 0, 1, 0 ],
          [ 1, 1, 1, 0, 1, 0, 1, 0 ],
          [ 0, 0, 0, 0, 1, 0, 1, 0 ],
          [ 0, 0, 1, 0, 0, 0, 0, 0 ]
        ]
      }
    },
    "user_id": "51aa0feb-320a-4468-aae7-8c109a0e85bb"
  }
]
```

### `GET /grids/:id/status`
Checks whether a specific grid currently has any pending modification requests.

Request
- Method: `GET`
- Route: `/grids/:id/status`
- Path Parameters:
  - `id`: UUID of the target grid
- Headers:
  - `Content-Type: application/json`
  - `Authorization: Bearer <token>`
- Query Parameters: None
- Body: None

Response
```json
{
    "message": "there are pending requests"
}
```

### `GET /grids/:id/history`
Retrieves the complete modification history of a specific grid, with optional date range filtering.

Request
- Method: `GET`
- Route: `/grids/:id/history`
- Path Parameters:
  - `id`: UUID of the target grid
- Headers:
  - `Content-Type: application/json`
  - `Authorization: Bearer <token>`
- Query Parameters:
  - `after` (optional): date string to filter updates created after this timestamp
  - `before` (optional): date string to filter updates created before this timestamp
- Body: None

Response
```json
[
  {
    "id": "105f9912-4b0c-465a-af91-7101559d7830",
    "matrix": [
      [ 1, 1, 0, 0, 0, 0, 1, 1 ],
      [ 1, 1, 1, 1, 0, 1, 1, 0 ],
      [ 0, 1, 1, 1, 0, 1, 0, 1 ],
      [ 1, 1, 0, 0, 0, 0, 1, 1 ],
      [ 0, 0, 0, 0, 0, 0, 0, 0 ],
      [ 0, 1, 1, 0, 0, 1, 0, 0 ],
      [ 0, 0, 0, 0, 1, 0, 1, 0 ],
      [ 0, 1, 1, 1, 0, 1, 0, 0 ],
      [ 1, 0, 1, 0, 1, 0, 0, 0 ]
    ],
    "timestamp": "2026-12-03T11:15:00.000Z",
    "request_id": 8,
    "Request": {
      "id": 8,
      "create_date": "2026-12-02T17:45:55.000Z",
      "status": "approved",
      "modifies": [
        [ 1, 2 ],
        [ 3, 4 ],
        [ 5, 6 ],
        [ 0, 1 ],
        [ 6, 3 ]
      ],
      "grid_id": "96d351a9-8b9a-427e-8e2a-84ffba10e296",
      "user_id": "26046dc0-5ddb-4b04-9d27-ae1622575415"
    }
  },
  {
    "id": "438bb2af-379d-4a80-a9e0-a01f4802519e",
    "matrix": [
      [ 1, 1, 0, 0, 0, 0, 0, 1 ],
      [ 1, 1, 0, 1, 0, 1, 1, 0 ],
      [ 0, 1, 1, 1, 0, 1, 0, 0 ],
      [ 1, 1, 0, 0, 0, 0, 1, 1 ],
      [ 0, 0, 0, 0, 0, 0, 0, 0 ],
      [ 0, 1, 1, 0, 1, 1, 0, 0 ],
      [ 0, 0, 0, 0, 1, 0, 1, 0 ],
      [ 0, 0, 1, 1, 0, 1, 0, 0 ],
      [ 1, 0, 1, 0, 1, 0, 0, 0 ]
    ],
    "timestamp": "2026-11-26T18:10:00.000Z",
    "request_id": 16,
    "Request": {
      "id": 16,
      "create_date": "2026-11-25T12:08:19.000Z",
      "status": "approved",
      "modifies": [
        [ 2, 1 ],
        [ 4, 5 ],
        [ 6, 0 ],
        [ 1, 7 ],
        [ 7, 2 ]
      ],
      "grid_id": "96d351a9-8b9a-427e-8e2a-84ffba10e296",
      "user_id": "2c9e9a03-f97f-4c87-8107-8d4ccaae6013"
    }
  },
  {
    "id": "458d6576-5040-4d05-b6ca-84ac575aee5e",
    "matrix": [
      [ 1, 1, 0, 0, 0, 0, 0, 1 ],
      [ 1, 1, 0, 1, 0, 0, 1, 0 ],
      [ 0, 1, 1, 1, 0, 1, 0, 0 ],
      [ 1, 1, 1, 0, 0, 0, 1, 1 ],
      [ 0, 0, 0, 0, 1, 0, 0, 0 ],
      [ 0, 1, 1, 0, 1, 1, 0, 0 ],
      [ 0, 0, 0, 0, 1, 0, 1, 0 ],
      [ 0, 0, 1, 1, 0, 1, 0, 1 ],
      [ 0, 0, 1, 0, 1, 0, 0, 0 ]
    ],
    "timestamp": "2026-11-21T09:45:00.000Z",
    "request_id": 15,
    "Request": {
      "id": 15,
      "create_date": "2026-11-20T15:33:48.000Z",
      "status": "approved",
      "modifies": [
        [ 7, 7 ],
        [ 2, 3 ],
        [ 5, 1 ],
        [ 0, 8 ],
        [ 4, 4 ]
      ],
      "grid_id": "96d351a9-8b9a-427e-8e2a-84ffba10e296",
      "user_id": "26046dc0-5ddb-4b04-9d27-ae1622575415"
    }
  }
]
```

### `GET /grids/:id/requests`
Retrieves all pending update requests submitted for a specific grid owned by the authenticated user.

Request
- Method: `GET`
- Route: `/grids/:id/requests`
- Path Parameters:
  - `id`: UUID of the target grid
- Headers:
  - `Content-Type: application/json`
  - `Authorization: Bearer <token>`
- Query Parameters: None
- Body: None

Response
```json
[
  {
    "id": 9,
    "create_date": "2026-12-01T08:50:17.000Z",
    "status": "pending",
    "modifies": [ [ 0, 0 ] ],
    "grid_id": "f1004ecb-9778-4954-a2cc-901d40623d9c",
    "user_id": "48a36ec3-31dc-42a4-bd34-bfb87219fff2"
  },
  {
    "id": 14,
    "create_date": "2026-11-28T18:11:49.000Z",
    "status": "pending",
    "modifies": [ [ 0, 0 ] ],
    "grid_id": "f1004ecb-9778-4954-a2cc-901d40623d9c",
    "user_id": "c9086766-cce1-4d0a-b8c8-df97817c40e0"
  }
]
```

### `GET /grids/:id/solve`
Computes the optimal path between a start and goal coordinate on a given grid using the A* algorithm, deducting 0.025 credits per cell.

Request
- Method: `GET`
- Route: `/grids/:id/solve`
- Path Parameters:
  - `id`: UUID of the target grid
- Headers:
  - `Content-Type: application/json`
  - `Authorization: Bearer <token>`
- Query Parameters: None
- Body:
  ```json
  {
    "start": { "x": 2, "y": 0 },
    "goal": { "x": 7, "y": 8 }
  }
  ```

Response
```json
{
  "path": [
    [ 2, 0 ],
    [ 3, 0 ],
    [ 4, 1 ],
    [ 4, 2 ],
    [ 5, 3 ],
    [ 6, 4 ],
    [ 7, 5 ],
    [ 7, 6 ],
    [ 7, 7 ],
    [ 7, 8 ]
  ],
  "pathTime": 10,
  "pathCost": 10.65685424949238
}
```

### `PATCH /grids/:id`
Submits cell modifications for a grid, deducting 0.35 credits per modified cell. Changes are applied immediately if the requester is the grid creator; otherwise, a pending update request is created.

Request
- Method: `PATCH`
- Route: `/grids/:id`
- Path Parameters:
  - `id`: UUID of the target grid
- Headers:
  - `Content-Type: application/json`
  - `Authorization: Bearer <token>`
- Query Parameters: None
- Body:
  ```json
  {
    "modifies": [
    [ 1, 1 ],
    [ 1, 2 ],
    [ 1, 3 ]
  ],
  }
  ```

Response
```json
{
  "create_date": "2026-12-15T01:09:30.908Z",
  "status": "pending",
  "id": 25,
  "modifies": [
    [ 1, 1 ],
    [ 1, 2 ],
    [ 1, 3 ]
  ],
  "grid_id": "96d351a9-8b9a-427e-8e2a-84ffba10e296",
  "user_id": "51aa0feb-320a-4468-aae7-8c109a0e85bb"
}
```

### `PATCH /requests/:id/approve`
Approves or rejects a pending modification request. Only the creator of the target grid can perform this action.

Request
- Method: `PATCH`
- Route: `/requests/approve`
- Path Parameters:
  - `id`: ID of the update request
- Headers:
  - `Content-Type: application/json`
  - `Authorization: Bearer <token>`
- Body:
  ```json
  {
    "approve": true
  }
  ```

Response
```json
{
    "message": "request accepted succesfully."
}
```

## Database Documentation

The application relies on PostgreSQL for persistent data storage, structured according to the Entity-Relationship diagram shown below:

![er*diagram](/readme-content/ER%20Diagram.png)

### Tables Schema

- `users`: stores registered user accounts, authentication credentials, and credit balances.
  - `id` (`UUID`, primary key): unique identifier for the user;
  - `name` (`TEXT`, not null): user's first name;
  - `surname` (`TEXT`, not null): user's last name;
  - `admin` (`BOOLEAN`, not null): flag indicating whether the user holds administrator privileges;
  - `email` (`TEXT`, unique, not null): user's email address used for login and credit recharges;
  - `password` (`TEXT`, not null): password for authentication;
  - `credit` (`NUMERIC(7, 3)`, not null): remaining credit balance available for grid operations.

- `grids`: stores the 2D grid models created by users along with their current configuration.
  - `id` (`UUID`, primary key): unique identifier for the grid;
  - `size` (`INTEGER[]`, not null): array storing the grid dimensions;
  - `instance` (`JSONB`, not null): JSON object representing the configuration ready to be passed directly to the `AStarFinder` constructor;
  - `user_id` (`UUID`, foreign key `users(id)`, not null): Reference to the user who created the grid.

- `requests`: tracks cell modification proposals submitted for grids.
  - `id` (`SERIAL`, primary key): auto-incrementing integer identifier for the request;
  - `create_date` (`TIMESTAMP`, not null): timestamp indicating when the request was submitted;
  - `status` (`stat`, not null): current state of the request (`'pending'`, `'approved'`, or `'rejected'`);
  - `modifies` (`INTEGER[][]`, not null): 2D array of `[x, y]` coordinate pairs targeted for modification;
  - `grid_id` (`UUID`, foreign key `grids(id)`, not null): reference to the target grid;
  - `user_id` (`UUID`, foreign key `users(id)`, not null): reference to the user who proposed the modification.

- `oldgrids`: maintains a historical snapshot of grid states whenever an update is applied.
  - `id` (`UUID`, primary key): unique identifier for the historical snapshot;
  - `matrix` (`INTEGER[][]`, not null): 2D matrix representing the grid configuration at that point in time;
  - `timestamp` (`TIMESTAMP`, not null): timestamp recording when the historical snapshot was saved;
  - `request_id` (`INTEGER`, foreign key `requests(id)`, not null): reference to the approved modification request that triggered this version.

### Transactions
Database transactions, managed via Sequelize, have been implemented across critical multi-step operations to guarantee data consistency and integrity. Specifically, transactions ensure that compound actions, such as deducting user credits while creating a new grid, charging credits when submitting an update request, or updating a grid's matrix while simultaneously archiving its previous state in `oldgrids` and marking the corresponding request as `'approved'`, either complete entirely or roll back atomically in case of errors.

## Testing

The backend includes automated unit tests built using the Jest testing framework, alongside end-to-end API tests configured via a Postman collection.

### Unit Testing (Jest)
Unit tests have been implemented using Jest to verify core application functions and business logic in isolation. To execute the test suite run the following command inside the root directory:

   ```bash
   npm run test
   ```

### API Testing (Postman)
To verify the behavior of all exposed APIs, open Postman and import both the collection and the environment files located in the `/collections` directory of the repository. Select the imported environment, open the collection, and click Run to execute the full suite of API requests. Ensure the backend server is up and running locally before starting the test run.
