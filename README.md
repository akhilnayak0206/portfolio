# Akhil Nayak's Portfolio

My portfolio, built as a vintage tape deck you can play. Each cassette is a part of my work.

**Live site:** https://akhiln.vercel.app

## What's inside

- **Tape deck:** six cassettes covering my intro, career, stack, projects, a game and how to hire me, each with its own music made in the browser
- **Jam:** a 30-second rhythm game
- **Voice messages:** visitors can record up to a minute, play it back and send it, or type instead. Messages arrive in Telegram.
- **Dark and light mode:** dark by default
- **Other pages:** Projects, Skills and Contact

## Built with

Next.js (Pages Router), React, TypeScript, Sass and the Web Audio API.

## Run it locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Then open http://localhost:3000.

Fill in `.env.local` with your own values:

| Variable | What it is |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | The site's API address. Use `http://localhost:3000/api` locally. |
| `NEXT_PUBLIC_GOOGLE_ANALYTICS` | Google Analytics ID |
| `NEXT_PUBLIC_GOOGLE_SEO` | Google Search Console verification code |
| `NEXT_PUBLIC_IP_INFO_TOKEN` | ipinfo.io token |
| `SECRET_API_CALLED` | Telegram bot address, ending in `/sendMessage`. Keep it secret. |
| `CHAT_ID` | Telegram chat that receives the messages |
| `NEXT_PUBLIC_SITE_URL` | Optional. The site's public address, if Vercel's own isn't the right one. |

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm start` | Run the production build |
| `npm run lint` | Check the code |

## Where to change things

- `components/deck/`: the tape deck, game, message recorder and tapes
- `utils/achievement.json`, `utils/projects.json`, `utils/skills.json`: career, projects and skills
- `defaultData.json`: contact links
- `pages/api/contact-mes.js`: message delivery
