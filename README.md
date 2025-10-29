# Inventory Management Frontend

A modern, responsive web application built with Angular 18 for managing inventory, orders, and events. This frontend application provides an intuitive user interface with real-time data visualization, comprehensive notification systems, and secure authentication.

![Application Overview](./docs/screenshots/app-overview.png)

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Development](#development)
- [Build](#build)
- [Project Structure](#project-structure)
- [Key Components](#key-components)
- [Authentication](#authentication)
- [API Integration](#api-integration)
- [Testing](#testing)
- [Screenshots](#screenshots)

## Features

### 🔐 Authentication & Authorization
- User login and registration
- JWT token-based authentication
- Route guards for protected pages
- Automatic token refresh mechanism

![Login Page](./docs/screenshots/login-page.png)

![Registration Page](./docs/screenshots/registration-page.png)


### 📅 Event Management
- Create and edit events
- Event list with advanced filtering
- Event type management
- Event visualization and analytics

![Event List](./docs/screenshots/event-list.png)

![Event Form](./docs/screenshots/event-form.png)

### 📊 Dashboard & Visualization
- Interactive charts and graphs using Highcharts
- Real-time data visualization
- Dashboard with key metrics
- Customizable dashboard layout

![Dashboard](./docs/screenshots/dashboard.png)

![Visualization](./docs/screenshots/visualization.png)

### 🔔 Notification System
- Real-time notifications
- Notification history
- Email, SMS, and WhatsApp integration support
- AI-powered notification suggestions

![Notifications](./docs/screenshots/notifications.png)

![Notification History](./docs/screenshots/notification-history.png)

## Tech Stack

- **Framework**: Angular 18.2.0
- **Language**: TypeScript 5.5.2
- **UI Library**: Angular Material 18.2.14 (Azure Blue theme)
- **Data Grid**: AG Grid Community 34.0.1
- **Charts**: Highcharts 12.3.0
- **Authentication**: @auth0/angular-jwt 5.2.0
- **HTTP Client**: Angular HttpClient
- **Forms**: Reactive Forms
- **Server-Side Rendering**: Angular SSR 18.2.5
- **Excel Export**: XLSX 0.18.5
- **Build Tool**: Angular CLI 18.2.5

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18.x or later)
- **npm** (v9.x or later) or **pnpm** (v8.x or later)
- **Angular CLI** (v18.2.5 or later)

```bash
# Verify Node.js installation
node --version

# Verify npm/pnpm installation
npm --version
# or
pnpm --version

# Install Angular CLI globally (if not already installed)
npm install -g @angular/cli
```

## Installation

1. **Clone the repository** (if applicable)
   ```bash
   git clone https://github.com/sivajeetsabdakar/frontend-demo-project.git
   cd InventoryMgmt/Frontend
   ```

2. **Install dependencies**
   
   Using npm:
   ```bash
   npm install
   ```
   
   Using pnpm:
   ```bash
   pnpm install
   ```
   
   Using yarn:
   ```bash
   yarn install
   ```

3. **Configure environment variables**
   
   Create or update `src/enviroments/environment.ts`:
   ```typescript
   export const environment = {
     production: false,
     apiUrl: 'http://localhost:5000/api', // Backend API URL
   };
   ```

## Development

### Start Development Server

Run the Angular development server:

```bash
npm start
# or
ng serve
```

The application will be available at `http://localhost:4200/`

The app will automatically reload if you change any of the source files.

### Development with Watch Mode

To build the project in watch mode:

```bash
npm run watch
# or
ng build --watch --configuration development
```

### Code Generation

Generate new components, services, or modules:

```bash
# Generate a component
ng generate component components/my-component

# Generate a service
ng generate service services/my-service

# Generate a guard
ng generate guard auth/my-guard
```

## Build

### Production Build

Build the project for production:

```bash
npm run build
# or
ng build
```

The build artifacts will be stored in the `dist/inv-management/` directory.

### Production Build Configuration

The production build includes:
- AOT (Ahead-of-Time) compilation
- Tree-shaking and minification
- Source map generation (optional)
- Output hashing for cache busting

### Server-Side Rendering (SSR)

The application supports SSR. To build and serve with SSR:

```bash
npm run serve:ssr:InvManagement
# or
node dist/inv-management/server/server.mjs
```

## Project Structure

```
Frontend/
├── src/
│   ├── app/
│   │   ├── auth/                    # Authentication module
│   │   │   ├── login/               # Login component
│   │   │   ├── auth.service.ts      # Authentication service
│   │   │   ├── auth.guard.ts        # Route guard
│   │   │   └── token.interceptor.ts # JWT token interceptor
│   │   ├── components/              # Feature components
│   │   │   ├── product/             # Product management
│   │   │   ├── order/               # Order management
│   │   │   ├── events/              # Event form component
│   │   │   ├── event-list/          # Event list component
│   │   │   ├── visualise/           # Dashboard & charts
│   │   │   ├── notification/        # Notification components
│   │   │   └── user/                # User registration
│   │   ├── services/                # API services
│   │   │   ├── product.service.ts
│   │   │   ├── order.service.ts
│   │   │   ├── event.service.ts
│   │   │   ├── dashboard.service.ts
│   │   │   └── ai-notification.service.ts
│   │   ├── models/                  # TypeScript models
│   │   ├── directives/              # Custom directives
│   │   ├── app.component.ts         # Root component
│   │   ├── app.module.ts            # Root module
│   │   └── app-routing.module.ts    # Routing configuration
│   ├── assets/                      # Static assets
│   │   └── icons/                   # SVG icons
│   ├── styles.css                   # Global styles
│   └── index.html                   # Entry HTML
├── public/                          # Public assets
├── angular.json                     # Angular configuration
├── package.json                     # Dependencies
└── tsconfig.json                    # TypeScript configuration
```

## Key Components

### Product Component
Manages product inventory with CRUD operations. Features include:
- Product list with AG Grid
- Add/Edit/Delete products
- Form validation

### Order Component
Handles order creation and management:
- Order form
- Order history
- Order status tracking

### Event Management
Comprehensive event management system:
- **EventListComponent**: Displays all events with filtering and sorting
- **EventFormComponent**: Create and edit events
- **EventActionsRendererComponent**: Custom AG Grid cell renderer for actions

### Visualization Component
Interactive dashboard with:
- **VisualiseComponent**: Main dashboard container
- **DashboardLayoutComponent**: Responsive grid layout
- **DashboardCardComponent**: Reusable dashboard cards
- Highcharts integration for data visualization

### Notification Component
Real-time notification system:
- **NotificationComponent**: Active notifications display
- **NotificationHistoryComponent**: Notification history and archive

## Authentication

The application uses JWT-based authentication:

1. **Login Flow**:
   - User enters credentials
   - Backend validates and returns JWT token
   - Token is stored in localStorage
   - Token is included in all subsequent API requests

2. **Route Protection**:
   - Routes are protected using `AuthGuard`
   - Unauthenticated users are redirected to login
   - Token is validated on each route change

3. **Token Interceptor**:
   - Automatically adds JWT token to HTTP requests
   - Handles token expiration
   - Refreshes tokens when needed

### Protected Routes

The following routes require authentication:
- `/add-event` - Create new events
- `/events` - View events list
- `/edit-event/:id` - Edit existing events
- `/visualise` - Dashboard and visualizations

## API Integration

The frontend communicates with the backend API through Angular services:

### Service Layer

All API calls are abstracted through service classes:

- `ProductService`: Product CRUD operations
- `OrderService`: Order management
- `EventService`: Event operations
- `DashboardService`: Dashboard data
- `AuthService`: Authentication operations

### API Base URL

Configure the API URL in `src/enviroments/environment.ts`:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:5000/api'
};
```

### Error Handling

HTTP errors are handled through:
- Angular HttpClient error handling
- Toast notifications (if implemented)
- Console logging for development

## Testing

### Unit Tests

Run unit tests using Karma:

```bash
npm test
# or
ng test
```

This will execute the unit tests via [Karma](https://karma-runner.github.io) and watch for file changes.

### Test Coverage

Generate code coverage report:

```bash
ng test --code-coverage
```

Coverage reports will be generated in `coverage/` directory.

### End-to-End Testing

To set up end-to-end testing:

1. Install a testing framework (e.g., Cypress, Playwright)
2. Configure in `angular.json`
3. Run e2e tests:
   ```bash
   npm run e2e
   ```

## Screenshots

### Authentication
![Login Page](./docs/screenshots/login-page.png)
*User login interface with secure authentication*

![Registration Page](./docs/screenshots/registration-page.png)
*New user registration form*

### Product Management
![Product Management](./docs/screenshots/product-management.png)
*Product list with AG Grid showing inventory details*

### Order Management
![Order Management](./docs/screenshots/order-management.png)
*Order creation and management interface*

### Event Management
![Event List](./docs/screenshots/event-list.png)
*Event list with filtering and sorting capabilities*

![Event Form](./docs/screenshots/event-form.png)
*Create and edit event form*

### Dashboard & Analytics
![Dashboard](./docs/screenshots/dashboard.png)
*Main dashboard with key metrics and widgets*

![Visualization](./docs/screenshots/visualization.png)
*Interactive charts and data visualization*

### Notifications
![Notifications](./docs/screenshots/notifications.png)
*Real-time notification panel*

![Notification History](./docs/screenshots/notification-history.png)
*Notification history and archive*


## Browser Support

- Chrome (latest)
- Firefox (latest)
- Edge (latest)
- Safari (latest)

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Troubleshooting

### Common Issues

**Issue**: `npm install` fails
- **Solution**: Clear npm cache and try again: `npm cache clean --force`

**Issue**: Port 4200 already in use
- **Solution**: Use a different port: `ng serve --port 4201`

**Issue**: CORS errors when calling API
- **Solution**: Ensure backend CORS is configured correctly

**Issue**: Build fails with memory errors
- **Solution**: Increase Node.js memory: `node --max-old-space-size=4096 node_modules/@angular/cli/bin/ng build`

## License

[Specify your license information here]

## Contact & Support

For questions, issues, or contributions:
- Create an issue in the repository
- Contact the development team

---

**Built with ❤️ using Angular 18**
