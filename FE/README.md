# ExamMatrix views (React)

The **V** in our MVC: `models/` hold the data, `controllers/` + `routes/` handle requests,
and this folder is the view layer, a React app that calls the controllers through the JSON API.

Vite + React, React Router, Context API, Axios, Tailwind CSS.

## First-time setup

From `backend/`, on the `react` branch:

```bash
npm create vite@latest views -- --template react   # only if views/ doesn't exist yet
cd views
npm install
npm install react-router-dom axios tailwindcss @tailwindcss/vite
```

Then copy the shared files over the Vite starter (replace `src/`, `index.html` and `vite.config.js`, add the two `.env` files), and copy the old styles:

```bash
cp ../../frontend/css/*.css src/styles/
rm -f src/App.css src/index.css   # Vite starter styles, not used
```

## Running locally

```bash
# terminal 1
cd backend && npm run dev              # Express on :5001

# terminal 2
cd backend/views && npm run dev        # React on http://localhost:5173
```

React (`:5173`) calls Express (`:5001`) directly, so the backend's CORS must allow
`http://localhost:5173` (`FRONTEND_URL` in `backend/.env`). If every request fails with a
CORS error in the browser console, that's the setting to check.

## Adding your page

1. Create it under `src/pages/admin/`, `src/pages/invigilator/` or `src/pages/public/`.
2. If it has an old CSS file, add one line to `src/styles/index.css` in the components layer.
3. Use Tailwind classes for new layout and responsiveness (`grid md:grid-cols-2 gap-4`).
4. In `src/App.jsx`, swap its `<ComingSoon .../>` for your component.
5. Call the server with `api()`, `upload()` or `download()` from `src/api/client.js` (Axios inside).
6. Get the logged-in user with `const { user } = useAuth();`.
7. Every page shows three states: `<Spinner/>` while loading, `<Message type="error">` on failure, then the content.
