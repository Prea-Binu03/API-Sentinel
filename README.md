
# API Sentinel – API Monitoring & Testing Platform

## About the Project

API Sentinel is a MERN stack application that I developed as a software development project.

The main idea behind this project is to make API testing and request management easier. Users can send different HTTP requests, check the response, view request history and save frequently used requests in collections.

I have used React for the frontend, Express and Node.js for the backend, and MongoDB to store request history and collections.

## Features

- **API Tester:** Send GET, POST, PUT, DELETE and PATCH requests.
- **Response Viewer:** Check response status, response time, response size and response body.
- **Request History:** View previously tested API requests.
- **Collections:** Save, load and delete API requests.
- **Dashboard:** View request statistics.
- **Validation:** Check URLs, HTTP methods and collection details.
- **Error Handling:** Handle invalid JSON, unsupported methods and unknown routes.

## Technologies Used

| Area | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML5, CSS3 |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Tools | VS Code, Git, GitHub, Code0, cURL |

## Application Architecture

The application follows a simple frontend and backend structure.

```text
React Frontend
      |
      | API Requests
      v
Node.js + Express.js
      |
      | Validation and Routes
      v
Mongoose Models
      |
      v
MongoDB Database
```

## Project Structure

```text
API-Sentinel/
├── client/
│   └── src/
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
├── ScreenShots/
└── README.md
```

## Screenshots

Here are some screenshots of the application.

### 1. Dashboard

![API Sentinel Dashboard](ScreenShots/dashboard.png)

### 2. API Request Tester

![API Request Tester](ScreenShots/dashbord1.png)

### 3. Request History

![Request History](ScreenShots/history.png)

### 4. Collections

![Collections](ScreenShots/Collections.png)

### 5. Monitoring

![Monitoring](ScreenShots/Mointoring.png)

### 6. Settings

![Settings](ScreenShots/Settings.png)

## How the Application Works

1. The user opens the API Tester and enters an API URL.
2. The user selects an HTTP method and sends the request.
3. The application displays the API response.
4. Request details are saved in MongoDB.
5. Users can view their request history and save requests in collections.

## Sample Backend Code

This is a small example of how request details are saved in MongoDB.

```javascript
const newRequest = await Request.create({
  ...req.body,
  method: method.toUpperCase(),
  url: url.trim()
})
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend welcome message |
| POST | `/api/requests` | Save request history |
| GET | `/api/requests` | Retrieve request history |
| DELETE | `/api/requests` | Clear request history |
| POST | `/api/collections` | Create collection |
| GET | `/api/collections` | Retrieve collections |
| DELETE | `/api/collections/:id` | Delete collection |

## Installation and Setup

### Requirements

- Node.js and npm
- MongoDB
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Prea-Binu03/API-Sentinel.git
cd API-Sentinel
```

### 2. Setup Backend

```bash
cd server
npm install
```

Create a `.env` file inside the server folder:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/api_sentinel
```

Start MongoDB and run the backend:

```bash
npm run dev
```

Backend URL: `http://localhost:5000`

### 3. Setup Frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

## Testing and Debugging

During development, I tested the main features using the browser and cURL.

Some of the tests I performed:

- Sent GET requests and checked the response.
- Tested POST, PUT and DELETE requests.
- Checked whether request history was saved in MongoDB.
- Created and deleted collections.
- Tested invalid URLs.
- Checked unsupported HTTP methods.
- Tested invalid JSON data.
- Checked the response for unknown routes.

## AI Development Experience – Code0

I used the Code0 VS Code extension during development to understand and improve parts of my application.

The following are the main activities where I used Code0:

**1. Project Structure Analysis**

Used Code0 to understand the existing frontend and backend structure. I also checked the suggested findings in the project files.

**2. Backend Code Review**

Used Code0 to review backend code and identify areas where validation and error handling could be improved.

**3. HTTP Method Validation**

Used Code0 to assist with creating middleware for validating HTTP methods. I tested the implementation using cURL and checked that unsupported methods return HTTP 405.

I reviewed the suggested changes before using them and tested the functionality independently.

## Limitations

- Scheduled and continuous API monitoring is not implemented yet.
- JSONPlaceholder is used for sample API testing. Its write operations return simulated responses.
- User login and authentication are not currently available.

## Future Improvements

- Add user authentication.
- Implement scheduled API monitoring.
- Add API performance charts and reports.
- Add an option to export request history.

## GitHub Repository

[View API Sentinel on GitHub](https://github.com/Prea-Binu03/API-Sentinel)

---

Developed by Prea Binu Varghese
