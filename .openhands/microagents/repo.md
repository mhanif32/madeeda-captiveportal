

# Project Overview

This repository contains a madeeda captive portal application with both frontend and backend components. The frontend is built using Vite, while the backend uses Node.js.

## File Structure

- **backend**: Contains server-side code.
  - `package.json`: Lists dependencies for the backend.
  - `server.js`: Main server file.
  - `public`: Public assets for the backend.
    - `favicon.png`, `index.html`, `logo.svg`: Static files used by the backend.

- **frontend**: Contains client-side code.
  - `README.md`: Provides an overview of the frontend setup and commands.
  - `package.json`: Lists dependencies for the frontend.
  - `vite.config.js`: Configuration file for Vite, including settings for iframes and CORS.
  - `src`: Source files for the frontend.
    - `App.css`, `App.jsx`, `index.css`, `main.jsx`: Main application components.
    - `assets`: Contains images and other static assets.
      - `hero.png`, `react.svg`, `vite.svg`: Static files used by the frontend.

## Running Tests

To run tests, you can use the following commands:
- For backend: `npm test`
- For frontend: `npx vitest`

These commands will execute the respective test suites and provide feedback on any issues found.

## Additional Information

For new developers:
1. Ensure all dependencies are installed by running `npm install` in both the `backend` and `frontend` directories.
2. Use Vite's development server for frontend: `npx vite`
3. Use Node.js to run the backend server: `node server.js`

Feel free to ask if you need more details on any specific part of the project!

