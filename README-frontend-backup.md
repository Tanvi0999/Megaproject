# StudentPath AI – Frontend

## Requirements
- Node.js 18 or later

## Run
Open this folder in VS Code, then run:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Structure
- `src/` – React entry point, routing and shared API helper
- `public/pages/` – existing StudentPath AI HTML pages
- `public/images/` – local images used by registration page

The existing page files are kept as-is and displayed through React routing to preserve their design. The API helper is in `src/api.js`; set `VITE_API_BASE_URL` in `.env` to point to your backend.


## Teacher: open a complete student profile

The React router serves `/student-profile?id=<student_id>`. The teacher dashboard supports
clicking any student-name/link/row carrying `data-student-id="<backend-id>"`.
The profile page requests `GET /api/students/{student_id}` from the FastAPI backend and
shows returned profile, attendance, marks, career recommendations and skill-gap fields.
Fields not returned by the backend are shown as “Not available”; the frontend does not
invent predictions.

The uploaded frontend archive does not contain the backend implementation or its prediction
routes. Attendance/marks prediction values will appear only when the backend returns them
in the student profile response or exposes the corresponding prediction endpoints. Ensure
the backend CORS policy allows the Vite frontend origin and configure `VITE_API_BASE_URL`.
