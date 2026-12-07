# Learn 4 Success – Library Manager

The app for **Learn 4 Success**, a 24×7 self-study library. It has two separate experiences:

- **Owner view** (`/owner`): run the library from a phone: settings, shifts, seats and fee plans
  (admissions, students, fees, reminders, attendance and reports arrive in the next phases).
- **Student view** (`/me`): a student's own home, plus the **Study Hub** (formulas, quizzes, speed maths, to-do).

Everything is free for one library with up to ~300 students: Netlify Free plan + MongoDB Atlas M0.
There is no email and no SMS anywhere. Logins use a mobile number and a password, and every
message is sent by a person tapping a WhatsApp button (`https://wa.me/<number>?text=…`).

English and Hindi everywhere, using the language switch.

## Tech

| Part | Choice |
|---|---|
| App | Next.js 16 (App Router, TypeScript), server mode |
| API | Route handlers in `app/api/**/route.ts` (Node.js runtime) |
| Database | MongoDB Atlas free M0, official `mongodb` driver, one cached client (`lib/server/db.ts`) |
| Validation | `zod` on every request body (`lib/schemas.ts`) |
| Auth | `bcryptjs` password hashes + `jose` signed JWT in an httpOnly, Secure, SameSite=Lax cookie (30 days) |
| Roles | `proxy.ts` (Next.js 16's name for middleware) redirects by role; every API route checks the role again |
| UI | Tailwind 4, `lucide-react`, `motion` on the welcome page |
| Hosting | Netlify Free plan, auto-deploy from GitHub `main` |

## Run it on your computer (VS Code on Windows)

1. Install **Node.js 22 LTS** from <https://nodejs.org> and **Git** from <https://git-scm.com>.
2. In VS Code: *Terminal → New Terminal*, then:

   ```bash
   git clone https://github.com/RtDeveloper36/Learn4Success.git
   cd Learn4Success
   npm install
   copy .env.example .env.local
   ```

3. Open `.env.local` and fill in the values (see *Environment variables* below). For local testing you
   can use your Atlas cluster with a separate database name, e.g. `MONGODB_DB=l4s_dev`.
4. Start it:

   ```bash
   npm run dev          # http://localhost:3000
   ```

5. Open <http://localhost:3000/login>, log in with `OWNER_PHONE` and `OWNER_INITIAL_PASSWORD`,
   and choose your own password when asked.

Other commands:

```bash
npm run lint         # ESLint
npm test             # unit tests (vitest)
npm run build        # production build
npm start            # run the production build locally (after npm run build)
```

## Environment variables

| Name | What it is |
|---|---|
| `MONGODB_URI` | Atlas connection string (secret) |
| `MONGODB_DB` | Database name, `l4s` |
| `AUTH_SECRET` | Long random string that signs logins. Make one with `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`. Changing it logs everyone out. |
| `OWNER_PHONE` | Owner's 10-digit mobile number (the owner login) |
| `OWNER_INITIAL_PASSWORD` | Used only once, to create the owner account on the first start. The app then forces a new password. |

`.env.example` lists them. Never commit `.env.local`.

## MongoDB Atlas setup (free)

1. Sign up at <https://www.mongodb.com/cloud/atlas/register> (no card needed) and create a **free M0 cluster**.
   Pick a region near you (e.g. Mumbai `ap-south-1`).
2. **Database Access → Add New Database User**: username + a strong password, role *Read and write to any database*.
3. **Network Access → Add IP Address → Allow access from anywhere (`0.0.0.0/0`)**.
   Netlify's servers do not have fixed IP addresses, so Atlas cannot list them one by one; the
   database user's password is what protects the data.
4. **Database → Connect → Drivers**: copy the connection string, put your user's password into it, and
   paste it as `MONGODB_URI` in Netlify (and in `.env.local`).

On the first request the app creates its indexes, the settings document and the owner account by itself.

## Deploy on Netlify (free)

1. Push this repository to GitHub.
2. On <https://app.netlify.com>: **Add new project → Import an existing project → GitHub → Learn4Success**.
   Netlify detects Next.js; `netlify.toml` sets the build command and Node 22. Leave the publish directory empty.
3. **Project configuration → Environment variables**: add the five variables above.
4. Deploy. Every push to `main` deploys again automatically.
5. Open `https://<your-site>.netlify.app/login` and log in as the owner.

Optional: to hide the Netlify feedback toolbar on preview links, go to **Project configuration →
Developer settings → Continuous deployment → Collaboration tools → Configure** and turn off the Netlify Drawer.

### Custom domain

**Domain management → Add a domain** in Netlify, then follow its DNS steps at your domain seller.
Netlify adds free HTTPS automatically.

### Watching free usage

Netlify's Free plan has a monthly credit allowance and a hard limit: it stops serving instead of
charging you. Check **Team → Usage & billing** once a month. The app keeps usage low: pages are
static, the APIs return small JSON, data is cached in the browser, and nothing renders heavy pages
on the server. Atlas M0 has 512 MB of storage; see **Database → Metrics** in Atlas.

## Routes

| Area | Routes | Who |
|---|---|---|
| Public | `/` welcome page, `/login`, Study Hub pages (`/home`, `/subjects`, `/practice`, …) | everyone |
| Account | `/change-password` | logged in |
| Student | `/me` | logged-in student |
| Owner | `/owner` dashboard, `/owner/settings` (library, shifts, seats, fee plans, account) | owner |

- Not logged in → `/login`; a student opening `/owner/*` → `/me`; the owner opening `/me` → `/owner`.
- A temporary password must be changed before anything else.
- Old Timetable Studio links (`/studio…`) and the removed Hindi notes (`/notes…`) redirect to the Study Hub.

## Login and security

- Mobile number + password. 5 wrong tries on a number lock it for 15 minutes (counted in MongoDB).
  The reply is the same whether or not the number has an account.
- Passwords are hashed with bcrypt (cost 10) and never returned by any API.
- Sessions carry a `tokenVersion`; changing the password or **Log out all devices** ends every other session.
- Changes from other websites are refused (same-origin check), and private API replies are never cached.
- **Forgot password**: the login page has a WhatsApp button to the library; the owner resets it.

## Project structure

```
app/                 pages; app/api/** = server routes; app/(hub)/** = Study Hub
components/app/      shared app frame (AppShell) and form pieces
components/auth/     login and password screens
components/owner/    owner dashboard and settings tabs
components/student/  student home
components/hub/      Study Hub
components/welcome/  welcome page
lib/auth/            session token, role redirects, password rules
lib/server/          env, MongoDB, API helpers, session checks (server only)
lib/client/          fetch + cache helper, error texts, language helper
lib/                 money (paise), phone numbers, IST dates, WhatsApp links, request schemas
proxy.ts             role redirects
tests/               vitest unit tests
```

Money is stored as whole paise and shown as ₹ with Indian grouping. Dates are stored in UTC and shown
in IST; "today" always means the IST day.

## Branding

`lib/brand.ts` holds the name, tagline, colours and the quotes shown in the Study Hub.
`public/brand/l4s-seal-badge.png` is the seal used on the welcome page, login and the app frame.
The library name, address, WhatsApp number and UPI ID are edited in the app: **Owner → Settings → Library**.
