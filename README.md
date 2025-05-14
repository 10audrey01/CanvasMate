# CS732 Project - Team Nimble Narwhals

Welcome to the CS732 project repository for Team Nimble Narwhals!

This project is a task management web application that integrates seamlessly with Canvas. Our app is designed to help students organise and manage their academic tasks efficiently.

## Team Members

- Chris Kwon _(ckwo873@aucklanduni.ac.nz)_
- Aarushi Parasrampuria _(apar544@aucklanduni.ac.nz)_
- Venxia Niu _(vniu740@aucklanduni.ac.nz)_
- Grace Kerr _(gker710@aucklanduni.ac.nz)_
- Ming Huang _(mhua948@aucklanduni.ac.nz)_
- Audrey You _(ayou332@aucklanduni.ac.nz)_

## Project Overview - Canvas Mate

Canvas Mate is a productivity application designed to help university students stay organised by combining task management with calendar based planning. The app features two main sections: a tasks page for managing to-dos and a calendar page for tracking deadlines and scheduled time to complete task. Tasks automatically sync between both views, and our integration with Canvas make it so real assignments are also displayed as tasks.

### Why We Built It:

Many students find it hard to stay on top of academic tasks because Canvas lacks flexibility, customisation and an engaging interface. While it offers a basic calendar and to-do list, it doesn't support features like task rearrangement, subtasks, or prioritisation, making it difficult to use effectively. This project fixes these pain points that by creating a user-friendly web app that connects to Canvas, pulls in assignments automatically, and adds features like time scheduling, and priority levels.

### Key Features

- **Task Management**: Add, remove, and edit tasks with priority levels and due dates.
- **Canvas Integration**: Sync assignments, tests and quizzes from Canvas, including details like points, deadlines, and class names.
- **Calendar**: Display tasks, assignments, and tests in monthly, weekly, and daily views. Users can adjust due dates by moving tasks. Additionally users can change scheduled time by resizing events on the calendar.
- **User Accounts**: Create accounts to associate Canvas data and tasks with individual users.
- **Minimalistic Design**: Clean and simple interface for ease of use. Users can chose between a light and dark colour mode.
- **Multiple Task Lists**: Create multiple task lists that link to specific colours, these align with colout-coded calendar tasks.
- **Added Task Details**: Display statuses (e.g., submitted/not submitted) for Canvas assignments.
- **Task Scheduling**: Users can specify when to work on tasks, which appear in the calendar.
- **Subtasks**: Create subtasks within a task.
- **List Manipulation**: Drag and rearrange lists to customise their order in the tasks page.
- **Task Display Options**: Choose between looking at tasks in the user made task lists, or view all tasks in one list. Users can chose which lists they want to view at one time on both the tasks and calendar page.
- **Task Filtering**: Tasks can be filtered by date.

## Technologies Used

### Core Technologies

- **Frontend**: Next.js, React, Tailwind CSS
- **Backend**: Node.js, Express
- **Database**: MongoDB, Mongoose
- **Testing**: Jest, React Testing Library

### Additional Tools and Libraries Used

- [**Canvas API**](https://canvas.instructure.com/doc/api/): Access Canvas user calendars and assignments.
- [**FullCalendar**](https://fullcalendar.io/): For advanced calendar functionality.
- [**Ant Design**](https://ant.design/) **&** [**NextUI**](https://www.heroui.com/) **&** [**React-Toastify**](https://www.npmjs.com/package/react-toastify): Component libraries for UI design.
- [**Postman**](https://www.postman.com/): API endpoint testing.
- [**Render**](https://render.com/): Deployment platform.
- **JWT (JSON Web Tokens)** : Used for secure user authentication and session management.

## File Structure

### Client

- **`app/`**: Contains pages and components for the frontend.
  - **`auth/`**: Login and registration pages.
  - **`calendar/`**: Calendar page implementation.
  - **`task/`**: Task management page implementation.
  - **`components/`**: Reusable UI components (e.g, modals, task lists, sidebar).
  - **`contexts/`**: Context providers for authentication, theme, and task management.
  - **`hooks/`**: Custom React hooks for API interactions and state management.
  - **`lib/`**: Utility functions for formatting and calculations.
  - **`public/`**: Static assets like images and icons.

### Server

- **`controllers/`**: Logic for handling API requests (e.g, Canvas and user data).
- **`middleware/`**: Authentication and error handling middleware.
- **`models/`**: Mongoose schemas for database.
- **`routes/`**: API route definitions.

## Getting Started

Follow these steps to set up and run the project locally:

### Prerequisites

Ensure you have the following installed on your system:

- Node.js (v16 or later)
- npm

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/UOA-CS732-S1-2025/group-project-nimble-narwhals.git
   cd group-project-nimble-narwhals
   ```

2. Install dependencies for both the client and server:

   ```bash
   cd client
   npm install
   cd ../server
   npm install
   ```

3. Set up environment variables:

   Insert two `.env` files, one in the `server` directory and another in the `client` directory (these should be sent to you seperately)

### Running the Application Locally

1. Start the backend:

   ```bash
   cd server

   npm start
   # or
   npm run dev
   ```

2. Start the frontend:

   ```bash
   cd client
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser to use the application.

### Logging In 
To enable Canvas integration, you **must** provide an access token linked to your Canvas account when logging into CanvasMate. This token allows our app to fetch assignment and calendar data securely via the Canvas API.

**Generating Your Own Access Token**

If you have a Canvas account, you can generate your own access token by following the official instructions provided in the Canvas API documentation:
[Manual Token Generation – Canvas API Docs](https://canvas.instructure.com/doc/api/file.oauth.html#manual-token-generation)

**Shared Demo Canvas Account (For Project Review)**

For convenience and ease of testing during the project demonstration, a shared Canvas account with pre-populated data has been created. This allows you to explore the app’s features without needing to use your personal Canvas account.
- Credentials and an access token for this account have been provided in the `test-login` folder in the Private info / API key / etc submission.

### Running Tests

To run the tests for the project:

1. Frontend tests:

   ```bash
   cd client
   npm test
   ```

2. Backend tests:

   ```bash
   cd server
   npm test
   ```

## Deployment

The application is currently deployed using [Render](https://render.com), with separate services for the backend and frontend. Because we are using the free plan on Render, the site may take up to a few minutes to spin back up.

Link to current deployment of Canvas Mate: https://group-project-nimble-narwhals-fe.onrender.com/

**Note:** Deployment through Vercel for the Next.js frontend and Express backend was first to be considered but it required a payed plan to deploy projects within organisations. We considered forking the repo to then deploy it but concluded that this would not reflect accurately on future iterations of the project, therefore we opted for deploying through Render.

### Deployment Order

> ⚠️ **Important:** The backend must be deployed **before** the frontend so that the `NEXT_PUBLIC_BASE_URL` env variable for the frontend can be correctly configured to the backend url.

---

### 1. Backend Deployment

The backend is deployed as a **Web Service** on Render, running a Node.js Express server. The following should be applied for deployment.

- **Install command**:

  ```bash
  npm install
  ```

- **Start command**:

  ```bash
  npm run start
  ```

- **Environment Variables**:
  Set up all necessary variables in Render for connecting to your database.
  ```bash
  CANVAS_ACCESS_TOKEN=<canvas-token>
  CANVAS_BASE_URL=https://canvas.instructure.com
  PORT=8080
  MONGO_DB_URI=<mongo-db-uri>
  JWT_SECRET=<jwt-secret>
  ```

Once deployed, note down the backend service URL (e.g., https://group-project-nimble-narwhals.onrender.com/).

### 2. Frontend Deployment

The frontend is deployed as a **Web Service** on Render using Next.js. The following should be applied for deployment.

- **Install command**:

  ```bash
  npm install
  ```

- **Build command**:

  ```bash
  npm run build
  ```

- **Start command**:

  ```bash
  npm run start
  ```

- **Environment Variables**:
  Assign the backend connection url to the deployed server.
  ```bash
  NEXT_PUBLIC_BASE_URL=https://group-project-nimble-narwhals.onrender.com/
  ```

This environment variable allows the frontend to make API requests to the deployed backend.

**Now you should have a working deployment of Canvas Mate!**

## Additional Attribution
  - The Canvas logo is a registered trademark of Instructure, Inc. and is used in our project under the brand guidelines provided by [Instructure's Brand Guide](https://www.instructure.com/about/brand-guide/digital-swag). All rights reserved to Instructure, Inc.
