<!--
Ishraq Chowdhury
File: README.md
December 14, 2026
Explains what DUQ is, how to set it up and run it, and how its matchmaking, Riot import, and API work
-->

# DUQ: League of Legends Duo Finder

DUQ is like Hinge, but instead of finding a date, you find a duo partner for League of Legends. Players create a profile with their rank, main position, and average KDA, and DUQ recommends the teammates they would play best with.

Built by Ishraq Chowdhury for CSCI 39548 (Practical Web Development) at Hunter College, Fall 2026.

## Features

- **Accounts:** create an account and log in. Passwords are stored as bcrypt hashes, and logins use a signed token in an httpOnly cookie.

- **Player profiles (full CRUD):** each account can create, view, edit, and delete one profile with a Riot ID, server region, rank, average KDA, and main position.

- **Import from Riot:** type your Riot ID and region, and DUQ fills in your solo/duo rank, your KDA from your last 10 ranked games, and the role you played most, using the Riot Games API. You check the values before saving.

- **Find my DUQ:** a rule-based matchmaking algorithm scores other players out of 100 and shows your best matches with the reasons behind each score. Your top match is marked **Most Compatible**, like Hinge's daily pick.

- **KDA ratings by role:** every card rates the player's KDA as below average, average, or above average for their main role, since supports naturally have a higher KDA than top laners. Matchmaking compares these ratings instead of raw KDA.

- **Protected changes:** anyone logged in can browse players, but only a profile's owner can edit or delete it.

- **Responsive design:** a navy and gold League of Legends theme with Hinge style profile cards that works on desktop and phone.

## Tech Stack

| Part | Tools |
| --- | --- |
| Frontend | React 19, Vite, React Router 7, axios, CSS |
| Backend | Node.js, Express 5, REST API |
| Database | PostgreSQL, Prisma ORM 7 |
| Security | bcryptjs, jsonwebtoken, cookie-parser |
| External API | Riot Games API (account-v1, league-v4, match-v5) |

## Project Structure

```
Final-Project/
├── client/                  React + Vite frontend
│   └── src/
│       ├── main.jsx         starts React Router
│       ├── router.jsx       which page shows for each URL
│       ├── api.js           every request to the API
│       ├── profileOptions.js
│       ├── index.css        theme colors and base styles
│       ├── app.css          page layout and components
│       ├── components/      Layout, AuthForm, ProfileForm, ProfileCard, ProfileList, MatchList
│       └── pages/           HomePage, AuthPage
└── server/                  Express + Prisma backend
    ├── index.js             starts the API and handles errors
    ├── routes/              authRoutes.js, profileRoutes.js, riotRoutes.js
    ├── lib/                 prisma.js, auth.js, matchmaking.js, kdaTiers.js, riotApi.js
    └── prisma/              schema.prisma, migrations/, seed.js
```

## Setup

You need Node.js 22 or newer and PostgreSQL. The commands below are for macOS with Homebrew.

### 1. Install and start PostgreSQL

```zsh
brew install postgresql@17
brew services start postgresql@17
```

### 2. Create the database

```zsh
psql postgres
```

Then run these one at a time:

```sql
CREATE USER duquser WITH PASSWORD 'duqsecret';
CREATE DATABASE duq OWNER duquser;
ALTER USER duquser CREATEDB;
\q
```

On Linux, open psql with `sudo -u postgres psql` instead.

### 3. Set up and start the server

From `Final-Project/server`:

```zsh
npm install
cp .env.example .env
```

Open `server/.env` and set `JWT_SECRET` to a long random string. This command makes one: `openssl rand -hex 32`.

Optional: to use **Import from Riot**, log in at https://developer.riotgames.com, copy your development API key, and set `RIOT_API_KEY` in `server/.env`. Development keys expire every 24 hours, so regenerate it when imports start failing. Without a key, everything else works and stats are entered by hand.

Then:

```zsh
npx prisma migrate deploy
npx prisma generate
npm run seed
npm run dev
```

- `migrate deploy` creates the tables from the saved migrations.

- `generate` builds the Prisma Client that the server uses.

- `seed` adds 12 sample players (tagged `#DUQ`) so there is someone to match with. It is safe to run more than once.

- The API runs at http://localhost:3001.

### 4. Start the client

In a second terminal, from `Final-Project/client`:

```zsh
npm install
npm run dev
```

Open http://localhost:5173.

## Using DUQ

1. You start on the log in page. Choose **Create an account**.

2. Create your player profile: type your Riot ID (`Name#TAG`) and region, then click **Import from Riot** to fill in your rank, KDA, and main position, or enter them by hand.

3. Click **Find my DUQ** on your profile to see your best matches.

For example, a Gold II Bot player with a 2.8 KDA gets WardQueen#DUQ, a Gold II Support with a 3.4 KDA, as a 100% match and their Most Compatible pick: same rank, partner roles, and both have an average KDA for their roles.

## How Matchmaking Works

The rules are in `server/lib/matchmaking.js` and `server/lib/kdaTiers.js`. Each match is scored out of 100.

| Factor | Rule | Points |
| --- | --- | --- |
| Region | Must be the same server | Filter |
| Position | The same main role is excluded. Partner roles (Bot and Support, Jungle with Mid or Top) score highest | 40 for partners, 20 for any other pair |
| Rank | More than 4 divisions (one tier) apart is excluded | 40, minus 10 per division apart |
| KDA | Each KDA is first rated against its own role (below), since matches are always between different roles | 20 for the same rating, 10 for one level apart, 0 for two |

### KDA ratings by role

| Role | Below average | Average | Above average |
| --- | --- | --- | --- |
| Top | under 2.0 | 2.0 to under 3.0 | 3.0 or more |
| Jungle | under 2.5 | 2.5 to under 3.5 | 3.5 or more |
| Mid | under 2.3 | 2.3 to under 3.3 | 3.3 or more |
| Bot | under 2.3 | 2.3 to under 3.3 | 3.3 or more |
| Support | under 2.8 | 2.8 to under 4.0 | 4.0 or more |

These cutoffs are rough starting estimates. Supports have the highest cutoffs because their assists count toward KDA. They can be tuned in `server/lib/kdaTiers.js` as real player data comes in.

## How Riot Import Works

The code is in `server/lib/riotApi.js`. The browser asks the DUQ server, and only the server talks to Riot, so the API key never leaves `server/.env`.

1. **Account (account-v1):** the Riot ID becomes a PUUID, Riot's permanent id for a player.

2. **Rank (league-v4):** the player's Ranked Solo/Duo tier and division.

3. **Recent games (match-v5):** the player's last 10 ranked games. Remakes and games with no lane are skipped.

4. **Results:** KDA is (kills + assists) / deaths over those games, and the main position is the role played most. Anything Riot doesn't have, like a rank for an unranked player, is left for the player to enter.

One import uses 13 Riot requests, which fits a development key's limit of 20 requests per second.

## API

| Method | Endpoint | Login needed | What it does |
| --- | --- | --- | --- |
| GET | `/api/health` | No | Checks that the server is running |
| POST | `/api/auth/register` | No | Creates an account and logs in |
| POST | `/api/auth/login` | No | Logs in |
| POST | `/api/auth/logout` | No | Logs out |
| GET | `/api/auth/me` | No | Returns who is logged in |
| GET | `/api/profiles` | No | Lists every profile |
| GET | `/api/profiles/:id` | No | Gets one profile |
| POST | `/api/profiles` | Yes | Creates your profile (one per account) |
| PATCH | `/api/profiles/:id` | Yes, owner only | Edits your profile |
| DELETE | `/api/profiles/:id` | Yes, owner only | Deletes your profile |
| GET | `/api/profiles/:id/matches` | No | Gets the best duo matches for a profile |
| GET | `/api/riot/player?riotId=Name%23TAG&region=NA` | Yes | Imports rank, KDA, and main position from the Riot API (saves nothing) |

Every profile the API returns also includes `kdaTier`, its KDA rating for its role (for example `"Average"`).

Errors use standard status codes: 400 invalid data, 401 not logged in, 403 not your profile, 404 not found, and 409 already exists. Riot import can also return 429 (too many Riot requests), 502 (Riot's servers had a problem), and 503 (no Riot key, or the key expired).

## Notes

- `server/.env` holds secrets and is never committed. `server/.env.example` lists the settings it needs.

- `RIOT_API_KEY` is optional. Without it, Import from Riot shows a message and players enter their stats by hand.

## Future Improvements

- An honor system: my professor suggested checking Riot accounts for bans and penalties, but Riot keeps those private, so DUQ would let players honor or report a duo after playing together to keep toxic players out of recommendations

- Profile prompts, like Hinge: "My go-to champion is…", "I tilt when…", "The best time to queue is…"

- Dealbreakers: filters for the rank range and roles you are willing to duo with

- Duo requests: like someone's profile, and when you both like each other, "It's a DUQ!"

- "We Met" style feedback: after a match, tell DUQ whether you duoed and how it went, so future recommendations get better

- A verified badge that proves you own your Riot ID: DUQ picks a profile icon, you switch to it in the League client, and DUQ checks your icon through the Riot API

- Re-import stats automatically so ranks and KDA stay up to date

- More profile details, such as a secondary role, favorite champions, and when someone usually plays

- Tune the KDA cutoffs for each role using real player data

- A new color scheme (Maybe)