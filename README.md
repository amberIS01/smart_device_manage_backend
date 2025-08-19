# Smart Device Management Platform

A backend system for managing smart devices with user authentication, device monitoring, and analytics capabilities.

## Features

- **User Authentication**: JWT-based authentication with secure password hashing
- **Device Management**: Full CRUD operations for smart devices
- **Device Monitoring**: Heartbeat system to track device status
- **Data Analytics**: Log device events and aggregate usage statistics
- **Rate Limiting**: API protection with configurable rate limits
- **Auto-deactivation**: Background job to deactivate inactive devices
- **Docker Support**: Containerized deployment with Docker Compose

## Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (jsonwebtoken)
- **Validation**: Joi
- **Security**: bcryptjs, helmet, cors
- **Testing**: Jest, Supertest
- **Containerization**: Docker, Docker Compose

## Prerequisites

- Node.js 18+ and npm
- MongoDB 6+ (or Docker for containerized setup)
- Git

## Installation

### Local Development

1. Clone the repository:
```bash
git clone <repository-url>
cd smart-device-platform
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file from the example:
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/smart-device-platform
JWT_SECRET=your-secret-key-here
JWT_EXPIRE=7d
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100
```

5. Start MongoDB locally (if not using Docker)

6. Run the development server:
```bash
npm run dev
```

The server will start on `http://localhost:3000`

### Docker Setup

1. Make sure Docker and Docker Compose are installed

2. Run the application with Docker Compose:
```bash
docker-compose up -d
```

This will start:
- MongoDB container on port 27017
- Application container on port 3000

To stop the containers:
```bash
docker-compose down
```

## API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication

All device endpoints require authentication. Include the JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

### Endpoints

#### Authentication

**Sign Up**
```http
POST /api/auth/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123",
  "role": "user"
}
```

**Login**
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

#### Device Management

**Create Device**
```http
POST /api/devices
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Living Room Light",
  "type": "light",
  "status": "active"
}
```

**Get All Devices**
```http
GET /api/devices?type=light&status=active
Authorization: Bearer <token>
```

**Get Device by ID**
```http
GET /api/devices/:id
Authorization: Bearer <token>
```

**Update Device**
```http
PATCH /api/devices/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Name",
  "status": "inactive"
}
```

**Delete Device**
```http
DELETE /api/devices/:id
Authorization: Bearer <token>
```

**Device Heartbeat**
```http
POST /api/devices/:id/heartbeat
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "active"
}
```

#### Device Logs & Analytics

**Create Log Entry**
```http
POST /api/devices/:id/logs
Authorization: Bearer <token>
Content-Type: application/json

{
  "event": "units_consumed",
  "value": 2.5
}
```

**Get Device Logs**
```http
GET /api/devices/:id/logs?limit=10&event=units_consumed
Authorization: Bearer <token>
```

**Get Usage Statistics**
```http
GET /api/devices/:id/usage?range=24h
Authorization: Bearer <token>
```

#### Health Check

**Check API Status**
```http
GET /health
```

## Testing

Run the test suite:
```bash
npm test
```

Run tests with coverage:
```bash
npm run test:ci
```

## Postman Collection

Import the Postman collection from `postman/Smart_Device_Platform.postman_collection.json` to test the API endpoints easily.

## Project Structure

```
smart-device-platform/
├── src/
│   ├── config/         # Database configuration
│   ├── controllers/    # Request handlers
│   ├── middleware/     # Auth, validation, error handling
│   ├── models/         # MongoDB schemas
│   ├── routes/         # API route definitions
│   ├── services/       # Business logic
│   ├── utils/          # Helper functions
│   ├── validators/     # Joi validation schemas
│   └── app.js          # Express app setup
├── tests/              # Test files
├── postman/            # Postman collection
├── .env.example        # Environment variables template
├── docker-compose.yml  # Docker Compose configuration
├── Dockerfile          # Docker image configuration
├── package.json        # Dependencies and scripts
├── README.md           # Documentation
└── server.js           # Application entry point
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3000 |
| `NODE_ENV` | Environment (development/production) | development |
| `MONGODB_URI` | MongoDB connection string | mongodb://localhost:27017/smart-device-platform |
| `JWT_SECRET` | Secret key for JWT signing | - |
| `JWT_EXPIRE` | JWT token expiration time | 7d |
| `RATE_LIMIT_WINDOW_MS` | Rate limit time window (ms) | 60000 |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | 100 |

## Key Design Decisions

### Architecture
- **Clean Architecture**: Separated concerns with controllers, services, and models
- **Stateless Design**: JWT-based authentication for scalability
- **Error Handling**: Centralized error middleware with proper HTTP status codes
- **Validation**: Input validation at the route level using Joi

### Security
- **Password Hashing**: bcryptjs with salt rounds for secure password storage
- **JWT Authentication**: Stateless authentication with configurable expiration
- **Rate Limiting**: Protection against brute force and DoS attacks
- **Helmet**: Security headers for production environment
- **CORS**: Configured for cross-origin requests

### Database Design
- **Indexes**: Optimized queries with proper indexing
- **Relationships**: Referenced documents for efficient data management
- **Virtuals**: Clean JSON responses with virtual fields

### Scalability Considerations
- **Pagination**: Built-in support for paginated responses
- **Aggregation Pipeline**: Efficient data analytics using MongoDB aggregation
- **Background Jobs**: Cron jobs for maintenance tasks
- **Docker Support**: Easy horizontal scaling with containers

## Assumptions Made

1. **Device Types**: Limited to predefined types (light, thermostat, meter, camera, sensor, other)
2. **User Roles**: Simple role system with 'user' and 'admin' roles
3. **Rate Limiting**: Applied globally to all API endpoints
4. **Auto-deactivation**: Devices inactive for 24 hours are automatically deactivated
5. **Usage Analytics**: Focused on 'units_consumed' events for meters

## Production Considerations

1. **Environment Variables**: Use strong, unique JWT secret in production
2. **MongoDB**: Configure replica sets for high availability
3. **Monitoring**: Implement application monitoring (e.g., New Relic, DataDog)
4. **Logging**: Use centralized logging (e.g., ELK stack)
5. **CI/CD**: Set up automated testing and deployment pipelines
6. **API Documentation**: Consider adding Swagger/OpenAPI documentation
7. **Load Balancing**: Use a load balancer for multiple instances
8. **Caching**: Implement Redis for caching frequently accessed data

## License

ISC

## Author

[Your Name]

## Support

For issues or questions, please create an issue in the repository.