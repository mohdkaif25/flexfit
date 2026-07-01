# FlexFit - Fitness & Diet Tracking Application

FlexFit is a modern, feature-rich MERN (MongoDB, Express, React, Node.js) stack application designed to help users track their workouts, monitor their diet and nutrition, log physical progress measurements, and view insightful visual reports of their health journey. 

The application is built with a **zero-config hybrid database layer** that automatically falls back to a local JSON file-based database if MongoDB is unavailable, making it extremely easy to set up and run in any environment.

---

## 🚀 Key Features

*   **Personalized Dashboard:** A centralized landing page displaying daily workout/nutrition progress, quick macro progress bars, motivational quotes, and recent logs.
*   **Detailed Workout Logger:** Log specific exercises, categories (Strength, Cardio, Stretching), sets, reps, weight, duration, and notes. Save custom templates for quick one-click logging.
*   **Nutrition & Meal Planner:** Log meals by categorizing them (Breakfast, Lunch, Dinner, Snack). Keep track of detailed foods, calories, and macronutrient targets (Protein, Carbs, Fats).
*   **Recipe Book:** Access built-in healthy recipes or create custom ones. Calories and macros are calculated automatically.
*   **Progress Metrics Log:** Record weight, body measurements (chest, waist, hips, biceps, thighs), and optional logs over time.
*   **Analytics & Visual Reports:** Interactive charts powered by Recharts displaying weight trends, calorie logs, and workout durations.
*   **Smart Fallback Database:** Dynamic switching between Mongoose (MongoDB) and Local JSON storage (`data/*.json`), guaranteeing offline capability and hassle-free local testing.

---

## 📊 System Workflows & Architecture

### 1. User Lifecycle Flow
This diagram illustrates the step-by-step workflow of a user interacting with FlexFit.

```mermaid
graph TD
    A[User visits website] --> B[Register / Login]
    B --> C[Auth Token saved in Context & LocalStorage]
    C --> D[Redirect to Dashboard]
    
    D --> E[Configure Health Targets]
    D --> F[Log Workout / Save Workout Template]
    D --> G[Log Meal / Save Custom Recipe]
    D --> H[Log Weight & Body Measurements]
    D --> I[View Dashboard Progress Bars & Quotes]
    
    F & G & H --> J[Analyze Data in Reports & Charts]
```

### 2. System Architecture & Hybrid DB Layer
The application architecture utilizes a React frontend and Node.js/Express backend. The backend dynamically determines database connectivity and falls back to JSON file storage if MongoDB is down.

```mermaid
graph TD
    subgraph Client [React Frontend - Vite]
        UI[UI Pages & Components]
        AC[Auth Context / State]
        RC[Recharts Visualizations]
        UI --> AC
        UI --> RC
    end

    subgraph Server [Backend - Express.js API]
        Router[Express Router]
        Middleware[JWT / Auth Middleware]
        Controllers[API Controllers]
        
        Router --> Middleware
        Middleware --> Controllers
    end

    subgraph Database [Storage / Data Layer]
        DB_Check{MongoDB Connected?}
        Mongoose[Mongoose Models & MongoDB]
        JSON_DB[Local JSON Fallback Model]
        
        Controllers --> DB_Check
        DB_Check -- Yes --> Mongoose
        DB_Check -- No --> JSON_DB
    end

    UI -- HTTP Requests / JWT Bearer Token --> Router
```

### 3. Database Entity Relationship Diagram (ERD)
The entity relationships show how the models are linked to the main `User` schema. All user-related logs carry a reference (`creator`) pointing back to the `User`.

```mermaid
erDiagram
    USER ||--o{ WORKOUT_LOG : "logs"
    USER ||--o{ WORKOUT_TEMPLATE : "creates"
    USER ||--o{ MEAL : "logs"
    USER ||--o{ RECIPE : "creates"
    USER ||--o{ PROGRESS_LOG : "records"

    USER {
        ObjectId _id PK
        string username
        string email
        string password
        number dailyCalorieTarget
        object targetMacros
        number height
        number weightTarget
    }

    WORKOUT_LOG {
        ObjectId _id PK
        string name
        date date
        array exercises
        string notes
        number duration
        ObjectId creator FK
    }

    WORKOUT_TEMPLATE {
        ObjectId _id PK
        string name
        string description
        array exercises
        ObjectId creator FK
    }

    MEAL {
        ObjectId _id PK
        string name
        date date
        string timeOfDay
        array foods
        number totalCalories
        number totalProtein
        number totalCarbs
        number totalFat
        ObjectId creator FK
    }

    RECIPE {
        ObjectId _id PK
        string name
        array ingredients
        array instructions
        number calories
        number protein
        number carbs
        number fat
        ObjectId creator FK
    }

    PROGRESS_LOG {
        ObjectId _id PK
        date date
        number weight
        object measurements
        string notes
        ObjectId creator FK
    }
```

---

## 📂 Project Directory Structure

```text
flexfit/
├── backend/
│   ├── config/            # DB connection setup
│   ├── controllers/       # Controller functions for endpoints
│   ├── data/              # Storage directory for local JSON database mode
│   ├── middleware/        # Authentication & JWT protection middleware
│   ├── models/            # Dynamic Models (MongoDB Schema + JSON DB Fallback)
│   ├── routes/            # Route declarations
│   ├── server.js          # Main application entry point & recipe seeding
│   └── package.json       # Backend dependencies & start scripts
├── frontend/
│   ├── public/            # Static assets
│   ├── src/
│   │   ├── assets/        # Images and frontend assets
│   │   ├── components/    # Reusable components (Navbar, QuotesCard)
│   │   ├── context/       # AuthState Context Provider
│   │   ├── pages/         # Page Views (Dashboard, Workouts, Diet, Progress, Reports, Schedule)
│   │   ├── App.jsx        # Main router setup and routes definitions
│   │   ├── index.css      # Core styles & Tailwind directives
│   │   └── main.jsx       # ReactDOM initialization
│   ├── tailwind.config.js # Tailwind CSS configuration
│   ├── vite.config.js     # Vite bundler configuration
│   └── package.json       # Frontend dependencies & build scripts
└── README.md              # Main project documentation
```

---

## 🛠️ Detailed Setup & Installation Guide

Follow these steps to run the application locally on your machine.

### Prerequisites
*   [Node.js](https://nodejs.org/) installed (v16+ recommended).
*   *Optional:* [MongoDB Community Server](https://www.mongodb.com/try/download/community) (If not running, the application will automatically fall back to using local JSON file persistence in `backend/data/`).

---

### Step 1: Set Up Backend

1.  Navigate to the backend directory:
    ```bash
    cd backend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Configure your environment variables. Create a `.env` file inside the `backend` folder and add the following config:
    ```env
    PORT=5000
    MONGO_URI=mongodb://127.0.0.1:27017/flexifit
    JWT_SECRET=supersecrettokenkey12345
    NODE_ENV=development
    ```
    *(Note: If you do not have MongoDB running, you can leave MONGO_URI out or let it fail, and the system will run in local JSON DB mode.)*
4.  Start the backend server:
    ```bash
    npm start
    ```
    *Output should state either:*
    *   `MongoDB Connected: 127.0.0.1` and `Server running on port 5000`
    *   `MongoDB connection failed: ...` and `FlexiFit is falling back to Local JSON File Database mode (persisted in data/*.json).`

---

### Step 2: Set Up Frontend

1.  Navigate to the frontend directory:
    ```bash
    cd ../frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Configure your environment variables. The frontend utilizes Vite, so variables must be prefixed with `VITE_`.
    Create a `.env` file in the `frontend` folder:
    ```env
    VITE_API_URL=http://localhost:5000/api
    ```
4.  Start the frontend in development mode:
    ```bash
    npm run dev
    ```
5.  Open your browser and navigate to the local URL (usually `http://localhost:5173`).

---

## 🧪 Production Build & Linting

### Linting Code (Oxlint)
To run static analysis checks on the frontend:
```bash
cd frontend
npm run lint
```

### Build for Production
To bundle the frontend application for deployment:
```bash
cd frontend
npm run build
```
This generates optimized HTML, JS, and CSS files in the `frontend/dist/` directory, which can be served by any static file hosting service or configured to be served via Express.
