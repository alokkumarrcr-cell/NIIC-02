# Navodaya Innovation & Incubation Centre Website

Open `index.html` in a browser to use the website. The public site and admin panel are implemented as a static demo with content saved in browser `localStorage`.

The site uses the transparent Navodaya logo at `assets/navodaya-logo-transparent.png` and a blue/dark-blue visual theme.

Admin login:

- Username: `admin`
- Password: `niic2026`

The admin can change the username and password from the Account tab. The forgot-password option resets the local demo password back to `niic2026`.

The `backend` folder contains an Express + MongoDB API scaffold for production content management. To run it later:

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

Update `.env` before deploying, especially `JWT_SECRET` and `ADMIN_PASSWORD`.
