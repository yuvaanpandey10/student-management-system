# EduManage Frontend

The React 19 frontend for the EduManage Student Management System, built with Vite 8.

## Local setup

```powershell
Copy-Item .env.example .env
npm ci
npm run dev
```

Set `VITE_API_URL` in `.env` to the backend API URL. The default is `http://localhost:5000/api`.

## Commands

```powershell
npm run lint
npm run build
npm run preview
```

The production bundle is written to `dist/`. Configure the static host to route unknown paths to `index.html` for client-side navigation.
