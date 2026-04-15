# User Management with MongoDB

A Node.js + Express + MongoDB Atlas user management application.

## Prerequisites

- Node.js (v18 or higher)
- An internet connection (the app connects to MongoDB Atlas)

## Setup & Start

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the server:
   ```bash
   npm run dev
   ```
   The server runs on **port 3050**.

3. Open your browser and go to:
   ```
   http://localhost:3050
   ```

## Features

- View all users in a sortable table
- Add a new user (First Name, Last Name, Email, Age)
- Edit an existing user via a modal dialog
- Delete a user
- Sort users alphabetically by First Name, Last Name, Email, or Age (ascending or descending)
- Search users by first name or last name
- 10 default users are seeded automatically on first run
- All data is persisted in MongoDB Atlas between server restarts


### AI made this README.md