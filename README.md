# DoubtDesk

A coding-help desk for beginner programmers. Students solve JavaScript problems, get up to three
AI hints that stop short of the answer, and then send their doubt to an instructor. Instructors can
start from an AI draft built on past answers, and nothing reaches a student until they send it.

## Why

Teaching large sections means the same doubts arrive again and again. Handing students a chatbot
gives away the answer; answering everything by hand does not scale.

## How it works

```
React (Vite) ──/api──> Express ──> MongoDB
                          └──────> Groq LLM (hints, drafts)
```

| Part | Decision |
| --- | --- |
| Hints | Three levels with tighter prompts first. A code check rejects replies that leak a solution and retries once |
| Drafts | Retrieval-augmented: up to 3 similar answered doubts (word overlap) go into the prompt. No vector database at this size |
| Human review | The draft fills the instructor's text box. The student sees only what the instructor sends |
| Running code | In a Web Worker with a 3 second timeout |
| Access | JWT with student, instructor and admin roles |
| Cost control | Per-user rate limit on both AI routes |

## Run it

Needs Node 22+, a MongoDB (local or Atlas) and a [Groq](https://console.groq.com) API key.

```bash
cd server
cp .env.example .env      # fill in the values
npm install
npm run seed              # demo users and 5 problems
npm run dev

# second terminal
cd client
npm install
npm run dev               # http://localhost:5173
```

Demo logins: `instructor@doubtdesk.test` and `student@doubtdesk.test`, with your `SEED_PASSWORD`.

## Test

```bash
cd server
npm test              # needs MongoDB on localhost; the LLM is faked
npm run eval:hints    # real model: counts hints that leak code or run long
```

## Deploy

Set `MONGO_URI`, `JWT_SECRET` and `GROQ_API_KEY` on the host.

- **Vercel:** `vercel.json` serves the React build as static files and the API as one function.
  Atlas must allow connections from Vercel (Network Access), since its IP addresses change.
- **Anywhere with containers:** `Dockerfile` builds one service with both.

Then run `npm run seed` once from your machine with the same `MONGO_URI`.

## Known limits

- Tests run in the student's browser, so pass counts can be faked. Grading would need a server sandbox.
- The leak check is pattern-based and will miss a solution written in plain words.
- The rate limiter is in memory, so it covers one server instance. On serverless hosts it is only approximate.
