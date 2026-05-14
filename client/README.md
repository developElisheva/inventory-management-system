# Inventory Management System

A full stack inventory management system for managing products and their lifecycle statuses.

The project includes a React + TypeScript frontend and a Node.js + Express backend.  
Data is stored locally in JSON files, as required by the assignment.

## Tech Stack

### Frontend
- React
- Vite
- TypeScript
- MUI

### Backend
- Node.js
- Express
- JavaScript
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
- Search products
- Filter products by status
- Find product by ID
- Client-side pagination
- Dark mode
- Optimistic UI update for single product deletion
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

### Frontend Production Build

To verify that the frontend builds successfully, run:

```bash
cd client
npm run build
```

## Project Structure

```txt
inventory-management-system
├── client
│   └── src
│       ├── api
│       │   └── productsApi.ts
│       ├── types
│       │   └── product.ts
│       ├── App.tsx
│       ├── index.css
│       ├── main.tsx
│       └── vite-env.d.ts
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

## Frontend Architecture

The frontend is built with React, Vite, TypeScript and MUI.

The main frontend responsibilities are:
- Displaying products
- Creating and editing products
- Showing validation errors returned from the backend
- Sending API requests to the backend
- Supporting search, filtering, pagination and dark mode
- Providing a clear user experience for product status changes and bulk actions

API calls are separated into:

```txt
client/src/api/productsApi.ts
```

Shared frontend types are stored in:

```txt
client/src/types/product.ts
```

This keeps product models, API responses and form data typed and easier to maintain.

## API Endpoints

### Products

```txt
GET    /api/products
GET    /api/products/:id
POST   /api/products
PUT    /api/products/:id
DELETE /api/products/:id
```

### Status

```txt
PATCH  /api/products/:id/status
```

### Bulk Actions

```txt
POST   /api/products/bulk-delete
POST   /api/products/bulk-status
```

### Audit Log

```txt
GET    /api/products/:id/audit-log
```

### Health Check

```txt
GET    /api/health
```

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

The frontend includes an `Admin mode` checkbox that sends this header when enabled.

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

## Search, Filtering and Pagination

Search, filtering and pagination are implemented on the client side.

The search field checks:
- Product name
- SKU
- Status
- Product ID
- Customer ID

The status filter allows filtering products by lifecycle status.

This approach is suitable for this assignment because the data is stored in local JSON files and the expected dataset is small.

For a larger production system, search, filtering and pagination should be moved to the backend or database level.

## Find Product by ID

The frontend includes a dedicated `Find by Product ID` field.

This feature uses the backend endpoint:

```txt
GET /api/products/:id
```

This demonstrates that the client can load a single product directly by its ID.

## Dark Mode

Dark mode is implemented using MUI `ThemeProvider`.

The frontend keeps a `darkMode` state and switches the MUI palette mode between `light` and `dark`.

## Optimistic UI Updates

Optimistic UI update is implemented for single product deletion.

The product is removed from the table immediately after the user clicks delete.  
If the backend request fails, the previous product list is restored and an error message is displayed.

Status changes still wait for the backend response because they depend on business rules and may fail validation.

## TypeScript

TypeScript is used on the client side.

It improves type safety for:
- Product models
- Product statuses
- API responses
- Audit log records
- Form data
- Component state

The main shared types are defined in:

```txt
client/src/types/product.ts
```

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

### Constants for Product Statuses

Product statuses are stored as constants to avoid duplicated strings and reduce the risk of typos.

### Client-Side Search and Pagination

Search, filtering and pagination are implemented on the client side because the assignment uses local JSON files and a small dataset.

For larger datasets, this logic should move to the backend or database level.

### MUI for Frontend

MUI was used to build a clean and consistent user interface quickly.

This allowed more focus on business logic, validation, and architecture.

## Bonuses Implemented

- Search and filtering
- Client-side pagination
- TypeScript on the client side
- Dark mode
- Optimistic UI update for single product deletion

## AI Usage

AI tools were used to support planning, code organization, implementation guidance and debugging.

All code was reviewed, adjusted and tested during development.

## What I Would Improve With More Time

- Add automated tests for backend business rules
- Improve bulk action result display with a detailed result table
- Add environment variables for API URLs and ports
- Move search, filtering and pagination to the backend for larger datasets
- Replace local JSON files with a real database
- Add real authentication and authorization