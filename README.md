# Inventory Management System

A full stack inventory management system for managing products and their lifecycle statuses.

The project includes a React frontend and a Node.js + Express backend.  
Data is stored locally in JSON files, as required by the assignment.

## Tech Stack

### Frontend
- React
- Vite
- MUI
- JavaScript

### Backend
- Node.js
- Express
- Local JSON files

## Main Features

- View all products
- Create a new product
- Edit product details
- Delete a product
- Select multiple products
- Delete multiple products
- Change product status
- Change status for multiple products
- View product audit log
- Backend validation for business rules
- Simulated Admin permission using a request header

## How to Run the Project

### Backend

Open a terminal and run:

```bash
cd server
npm install
npm run dev
```

The backend runs on:

```txt
http://localhost:4000
```

Health check endpoint:

```txt
GET http://localhost:4000/api/health
```

### Frontend

Open another terminal and run:

```bash
cd client
npm install
npm run dev
```

The frontend runs on:

```txt
http://localhost:5173
```

## Project Structure

```txt
inventory-management-system
├── client
│   └── src
│       ├── api
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
├── server
│   └── src
│       ├── constants
│       ├── controllers
│       ├── data
│       ├── repositories
│       ├── routes
│       ├── services
│       ├── validators
│       ├── app.js
│       └── server.js
└── README.md
```

## Backend Architecture

The backend is divided into clear layers.

### Routes

Routes define the API endpoints and connect each endpoint to the relevant controller function.

### Controllers

Controllers handle HTTP requests and responses.  
They do not contain business logic.

### Services

Services contain the main business logic of the application.

This includes:
- Product creation
- Product update
- Product deletion
- Status changes
- Bulk actions
- Audit log creation
- Business rule validation flow

### Repositories

Repositories handle data access.

In this project, repositories read from and write to local JSON files.

This keeps data access separated from the business logic and makes it easier to replace JSON files with a real database in the future.

### Validators

Validators contain reusable validation logic.

This includes:
- MAC address validation
- IMEI validation
- Product status validation
- Status requirement validation

### Constants

Constants store fixed values used across the application.

For example, product statuses are stored in one place to avoid hard-coded strings and reduce the risk of typos.

## Business Rules

The backend is the source of truth for all business rules.

The frontend helps the user by displaying forms, loading states and error messages, but all important validations are enforced by the backend.

Implemented business rules:

1. If `macAddress` is provided, it must be in a valid MAC address format.
2. If `imei` is provided, it must contain exactly 15 digits.
3. Moving a product to `ASSIGNED_TO_CUSTOMER` or higher requires `customerId`.
4. Moving a product to `READY_FOR_DELIVERY` or higher requires `imageUrl`.
5. If the user skips statuses, the backend still validates all requirements for the target status.
6. A product in `DELIVERED` status cannot move back to a lower status unless the request is performed by Admin.
7. Every status change is saved in the audit log.

## Product Statuses

The product lifecycle statuses are:

```txt
IN_STOCK
ASSIGNED_TO_CUSTOMER
IN_CONFIGURATION
READY_FOR_DELIVERY
DELIVERED
```

The statuses are stored as constants to keep the code consistent and avoid duplicated strings.

## Admin Simulation

A real authentication system is not required for this assignment.

Admin permission is simulated using the following request header:

```txt
x-admin: true
```

The backend checks this header when a user tries to move a product back from `DELIVERED` to a lower status.

## Audit Log

Every status change creates an audit log record.

Each audit log record includes:
- Product ID
- Previous status
- New status
- Who performed the change
- Change date and time

The audit log is stored in:

```txt
server/src/data/audit-log.json
```

## Bulk Actions

Bulk actions support partial success.

When multiple products are updated or deleted, some products may succeed while others may fail.

The backend returns a result for each product, including:
- Product ID
- Success status
- Success message or error message
- Error details when relevant

This gives the frontend clear feedback instead of treating the whole bulk action as only success or failure.

## Important Design Decisions

### Backend as Source of Truth

Business rules are enforced in the backend because frontend validation can be bypassed.

### Separate Status Change Endpoint

Status change is separated from regular product editing because it has special business rules and audit log requirements.

### Repository Layer

Data access is isolated inside repositories.

This makes it easier to replace JSON files with a real database in the future.

### Service Layer

Business logic is kept inside services.

This keeps routes and controllers simple and focused on request and response handling.

### MUI for Frontend

MUI was used to build a clean and consistent user interface quickly.

This allowed more focus on business logic, validation, and architecture.

## AI Usage

AI tools were used to support planning, code organization, and implementation guidance.

All code was reviewed, adjusted, and tested during development.

## What I Would Improve With More Time

- Add pagination and search to the products table
- Add a more detailed product edit screen
- Add frontend form validation before sending requests
- Add automated tests for backend business rules
- Improve bulk action result display with a detailed result table
- Add environment variables for API URLs and ports
- Replace local JSON files with a real database