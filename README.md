# FixQueue

A local maintenance desk for a hostel or small building. Log a broken tap, record its location, assign a technician and track the repair through Open, In progress and Done. Urgent active jobs appear first. Search by location, issue or assignee.

## Run with Node.js 24
From the extracted project directory run:

    npm ci
    npm test
    npm start

Open http://127.0.0.1:3000. Startup bundles React with esbuild. Express serves the HTML, CSS and JavaScript and stores records in repairs.sqlite. Back up that file while the server is stopped.

## API
GET and POST /api/repairs list and create requests. PUT and DELETE /api/repairs/:id replace and remove one request. Example POST or PUT body:

    {"title":"Leaking tap","place":"B12","owner":"Sam","priority":"Urgent","status":"Open"}

Priority is Normal or Urgent. Dates use UTC. Deletion is permanent.

Designed for a single operator on localhost. No login or access controls. Add authentication, authorization and persistent storage before hosting for shared use. Static hosting alone cannot run the API.
