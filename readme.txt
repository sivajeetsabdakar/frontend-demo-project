# ClientRFPAssessment

A comprehensive solution for Client RFP (Request for Proposal) Assessment and management built with .NET Core and Angular.

## Project Overview

ClientRFPAssessment is a web-based application designed to streamline the process of handling client requests for proposals. The system provides tools for assessment, tracking, and management of RFPs with a clean and intuitive user interface.

## Architecture

This project implements Domain-Driven Design (DDD) with Clean Architecture principles (inspired by Jason Taylor's approach), making it suitable for both microservices and monolithic deployments:

- **ClientRfpAssessMent.Domain**: Core domain entities and business rules at the center of the architecture
- **ClientRfpAssessMent.Application**: Application business logic and use cases
- **ClientRfpAssessMent.Persistence**: Data access and storage implementations
- **ClientRfpAssessMent.WebAPI**: API endpoints and controllers
- **CRMUI**: Angular-based front-end interface

The dependency flow strictly follows clean architecture principles, flowing from Domain Entities at the center outward through the Application layer to the Infrastructure layer (DB, external services).

## Key Technical Features

- **Clean Architecture**: Domain-centric design with clear separation of concerns
- **Mediator Pattern**: CQRS implementation using MediatR for command/query handling at controllers
- **Bearer Token Authentication**: JWT-based authentication (implemented but currently commented) with custom middleware
- **API Gateway Compatible**: Designed to work seamlessly in a gateway and microservice environment
- **Validation**: Implements FluentValidation with validators for robust input validation
- **.NET 8 Identity**: Modern identity management using the latest .NET identity features
- **Swagger Integration**: API documentation and testing through Swagger UI
- **Comprehensive Logging**: Sidecar logging with structured exception handling
- **Middleware Pipeline**: Custom middleware for request/response processing

## Tech Stack

### Backend
- .NET Core 8
- Entity Framework Core
- JWT Authentication
- RESTful API
- MediatR for CQRS pattern
- FluentValidation
- Serilog for structured logging

### Frontend
- Angular
- TypeScript
- Responsive design

## Getting Started

### Prerequisites
- .NET Core SDK 8.0 or later
- Node.js and npm
- SQL Server (or compatible database)

### Installation

1. Clone the repository:
   ```
   git clone [repository-url]
   ```

2. Set up the backend:
   ```
   cd ClientRFPAssessment
   dotnet restore
   dotnet build
   ```

3. Set up the frontend:
   ```
   cd CRMUI
   npm install
   ```

4. Configure your database connection in `ClientRfpAssessMent.WebAPI/appsettings.json`

5. Apply database migrations:
   ```
   dotnet ef database update --project ClientRfpAssessMent.Persistence
   ```

### Running the Application

1. Start the backend:
   ```
   cd ClientRfpAssessMent.WebAPI
   dotnet run
   ```

2. Start the frontend:
   ```
   cd CRMUI
   npm start
   ```

## Features

- User authentication and authorization
- Client management
- RFP document handling
- Assessment workflows
- Notification system (Email, SMS, WhatsApp)
- Reporting and analytics

## Project Structure

```
ClientRfpAssessMent.sln             # Solution file
ClientRfpAssessMent.Application/    # Application layer
  Features/                         # Feature-organized CQRS commands/queries
  Common/                           # Shared behaviors, validators, etc.
  Repositories/                     # Repository interfaces
ClientRfpAssessMent.Domain/         # Domain entities and logic
  Entities/                         # Domain models
  Common/                           # Base entities and shared domain concepts
ClientRfpAssessMent.Persistence/    # Data access layer
  Context/                          # EF context implementation
  Repositories/                     # Repository implementations
ClientRfpAssessMent.UnitTest/       # Unit tests
ClientRfpAssessMent.WebAPI/         # API endpoints
  Controllers/                      # API controllers
  Middleware/                       # Custom middleware components
CRMUI/                             # Angular frontend
```

## Configuration

The application can be configured through the `appsettings.json` file, which includes settings for:

- UI configuration
- Feature toggles
- Email (SMTP) settings
- Logging configuration
- JWT authentication
- And more

## Logging

The system uses Serilog for structured logging, with daily rolling log files stored in the `logs` directory. The sidecar logging approach ensures that all exceptions and application events are properly captured and can be monitored.

## License

[Specify your license information here]

## Contact

[Your contact information]