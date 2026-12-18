# Bahir Dar Tourism Management System

A full-stack tourism platform focused on showcasing the destinations, culture, history, and natural attractions of Bahir Dar and the Lake Tana area of Ethiopia.

> **Project status:** Under active development.

## Project Overview

The system is being developed with a modern React frontend, a PHP backend, and PostgreSQL as its primary database. The interface is intended to provide an immersive, responsive experience with interactive maps, motion, and 3D visual elements.

## Technology Stack

### Frontend
- React.js
- Vite
- Three.js
- React Three Fiber and Drei
- Framer Motion
- GSAP
- Tailwind CSS
- Leaflet

### Backend and Database
- PHP
- PostgreSQL
- PDO for database access

### Development Tools
- Visual Studio Code
- Git and GitHub
- XAMPP Apache for local PHP development
- pgAdmin 4 for PostgreSQL administration

## Planned and Developing Features

- Explore tourism destinations around Bahir Dar and Lake Tana.
- Destination information and imagery.
- Interactive map-based destination discovery.
- Responsive user interface with animation and 3D elements.
- PHP backend endpoints connected to PostgreSQL.
- User and administrative functionality as the project develops.

Features may change as implementation progresses.

## Project Structure

The repository is organized around a React frontend and a PHP backend. The main areas include:

```text
Bahir Dar Tourism Management System/
├── backend/              # PHP backend and database connection
│   └── db.php             # PostgreSQL connection configuration
├── public/                # Public frontend assets
├── src/                   # React application source
├── index.html
├── package.json
└── README.md
```

The exact files and folders may expand during development.

## Requirements

Install the following before running the project:

- Node.js and npm
- PHP
- Apache (for example, through XAMPP)
- PostgreSQL
- Git

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/tamirutakele/-bahir-dar-tourism-management-system.git
cd -bahir-dar-tourism-management-system
```

### 2. Install frontend dependencies

Run this command from the project root:

```bash
npm install
```

### 3. Configure PostgreSQL

1. Create or use a PostgreSQL database for the project (currently named `bahirdar_tourism` in the local development setup).
2. Configure the connection settings in `backend/db.php` for your own local environment.
3. Keep database passwords and other secrets out of Git. Do not commit your real credentials.

### 4. Start the React development server

From the project root:

```bash
npm run dev
```

Open the local address printed by Vite in your terminal.

### 5. Run the PHP backend locally

Configure Apache so it can serve the project's PHP backend, then open the relevant PHP endpoint through your local server. Ensure PHP has the PostgreSQL PDO driver enabled.

> The frontend development server and the PHP/Apache backend are separate services. Configure the frontend API base URL and backend CORS settings to match your local setup.

## Database

- Database system: PostgreSQL
- Local development database: `bahirdar_tourism`
- PHP database access: PDO

Create the required database tables using the project's SQL setup scripts when available. Never publish database passwords, API secrets, or private configuration files.

## Security Notes

- Keep `.env` and other secret configuration files out of version control.
- Use `.env.example` for documenting required environment variable names without real values.
- Use strong passwords outside local testing.
- Validate and authorize requests on the PHP backend.

## Contributing

This is an actively developed project. For suggestions or bug reports, open an issue in the GitHub repository.

## Author

**Tamiru Takele**  
Software Engineering

## Repository

[GitHub – Bahir Dar Tourism Management System](https://github.com/tamirutakele/-bahir-dar-tourism-management-system)
