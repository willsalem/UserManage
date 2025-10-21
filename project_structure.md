# User Management Project Structure

## Backend

```
backend/
├── api/
│   ├── __init__.py
│   ├── auth.py
│   ├── automation.py
│   └── users.py
├── models/
│   ├── __init__.py
│   ├── automation.py
│   └── user.py
├── services/
│   ├── __init__.py
│   └── scheduler.py
├── tests/
│   └── test_automation.py
├── venv/
├── app.py
├── config.py
└── requirements.txt
```

### Key Backend Components
- `api/`: Contains all API route definitions
- `models/`: Database models and schemas
- `services/`: Business logic and services
- `tests/`: Unit and integration tests

## Frontend

```
frontend/
├── src/
│   ├── components/
│   │   ├── AutomationContent.jsx
│   │   ├── Content.jsx
│   │   ├── PolicyContent.jsx
│   │   └── Sidebar.jsx
│   ├── services/
│   │   └── api.js
│   ├── files/
│   │   └── task_template_with_lists.xlsx
│   └── App.jsx
├── public/
├── package.json
└── vite.config.js
```

### Key Frontend Components
- `components/`: React components
- `services/`: API service definitions
- `files/`: Static files and templates

## Configuration Files

### Backend
- `requirements.txt`: Python dependencies
- `config.py`: Application configuration
- `app.py`: Main application entry point

### Frontend
- `package.json`: Node dependencies
- `vite.config.js`: Vite configuration

## Database
- SQLite database file: `backend/user_management.db`

## API Endpoints

### Automation
- GET `/api/automation/tasks`: List all scheduled tasks
- POST `/api/automation/tasks`: Create new task
- PUT `/api/automation/tasks/<id>`: Update task
- DELETE `/api/automation/tasks/<id>`: Delete task

### Users
- GET `/api/users`: List all users
- POST `/api/users`: Create new user
- PUT `/api/users/<id>`: Update user
- DELETE `/api/users/<id>`: Delete user

## Development Setup

1. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
flask run
```

2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```