# RedBus — Static Seat Booking UI

This is a small static HTML/CSS prototype for a bus seat booking UI. It uses HTML checkboxes to represent seats and a tiny bit of JavaScript to show the selected seat numbers.

Files
- `index.html` — main UI
- `css/styles.css` — styles

How to run
1. Open `index.html` in your browser (double-click or right-click -> Open with -> browser).

What it includes
- 40-seat layout (2x2 with aisle)
- Reserved seats are disabled and styled
- Click seats to select; selection summary updates live
- Responsive layout for narrow screens
Interactive features added
- Max selection limit: you can select up to 6 seats per booking.
- Booking modal: confirm a booking by filling name/email/phone and clicking "Pay & Book" (payment is simulated).
- Persistence: successfully booked (reserved) seats are saved to `localStorage` and remain reserved on reload.
- Preselect via URL: open `index.html?select=1,4,6` to preselect seats 1, 4 and 6 on load (reserved seats won't be preselected).

Notes and next steps
- This is still a static prototype; reserved seats are stored in the browser only. To make this multi-user you can add a backend (Node/Express, database) to coordinate reservations.
- I can add pricing, seat types, keyboard navigation, or a real payment integration next. Tell me which you'd like.

Enjoy! Open `index.html` in your browser and try selecting seats, then click Confirm Selection.

Authentication & trip-specific reservations
- Registration and login pages were added (`register.html`, `login.html`). Accounts are stored in `localStorage` (email/password) — this is only for demo purposes.
- You must be logged in to complete a booking. The header shows your session and allows logout.
- Trip-scoped reservations: reservations are stored per trip (origin|destination|date|busType). Change the travel fields and reservations update accordingly.

Bus types
- A `Bus type` selector is provided (Sleeper, Seater, AC). The selected type is saved with the reservation metadata.

Security note
- This prototype stores user data and reservations in localStorage for demonstration only. Do NOT use this approach for production; add a secure backend, hashed passwords, and proper authentication.

Server & SPA (demo)
 - I added a minimal Node/Express backend (`server.js`) that uses `bcryptjs` to hash passwords and `jsonwebtoken` (JWT) for session tokens. Data is stored in `data/db.json`.
 - A small React SPA (`spa.html` + `js/app.jsx`) is included which calls the API for pricing, auth, and reservations.

Run locally (Node.js required)
1. Install dependencies:
```powershell
cd 'c:\Users\tejas\OneDrive\Desktop\RedBus'
npm install
```
2. Start server:
```powershell
npm start
```
3. Open the SPA in a browser:
```powershell
start 'http://localhost:4000/spa.html'
```

Security / notes
- Passwords are hashed server-side with bcrypt.
- JWTs are returned by `/api/login` and must be stored by the client (the SPA stores it in localStorage in this demo).
- This setup is for local testing and demos only. For production, use HTTPS, secure cookies (HttpOnly), CSRF protections, input validation, and a proper database.

SPA improvements
- The SPA (`spa.html` + `js/app.jsx`) now contains proper React forms for Login and Register (no more prompt-based flow).
- Access tokens (JWT) are stored in localStorage; refresh tokens are stored as HttpOnly cookies by the server. The SPA automatically calls `/api/token` on 401 to refresh tokens.
- Accessibility: the seat grid uses ARIA grid/row/gridcell roles, supports keyboard navigation (arrow keys + Enter/Space to toggle), and includes status regions for messages.

If you want, next I can:
- Migrate from the in-browser Babel build to a proper React build with Vite or create-react-app.
- Replace localStorage token storage with secure cookies and server session handling.
- Add database migration to SQLite and improve concurrency handling.

Frontend static mock site
- I added a polished static frontend mock under the `frontend/` folder for a production-like UI. It includes:
	- `index.html` — landing page and search form
	- `search.html` — search page
	- `results.html` — results with filters (operator, departure time, max price) and sorting
	- `seats.html` — improved seat-map with window/aisle/premium visual cues and seat types, multi-step booking flow (passenger details & simulated payment modal)
	- `login.html`, `register.html` — simulated auth pages
	- `css/site.css`, `js/site.js` — styles and client-side behavior

How to run the mock frontend
Open the landing page in your browser:
```powershell
start 'c:\Users\tejas\OneDrive\Desktop\RedBus\frontend\index.html'
```

This frontend is static and demo-only. If you'd like, I can wire it to the Node/Express API (so bookings persist and auth works) or convert it to a React SPA.