# Alexis Drilon — Portfolio

My personal portfolio website: https://alexisyvone.vercel.app/

Built with React, Vite and Tailwind CSS. Sections: About, Projects, Skills, Education, Certificates and Contact.

## Run it on your computer

```bash
npm install
npm run dev
```

Then open the link that appears in the terminal (usually http://localhost:5173).

## The chatbot

The round button at the bottom right opens a chat assistant that answers questions about me
(projects, skills, education, certificates, contact). It does not use fixed answers. For every
question:

1. The website sends the question to `api/chat.js` (a server function on Vercel).
2. The function searches the knowledge base for the entries that match the question.
3. Only those entries are given to a free AI model (`liquid/lfm-3-1.7b:free` on OpenRouter), with
   strict rules to use nothing else. The answer comes back with the titles of the entries it used.

If the search finds nothing, the model is not asked, so it cannot invent an answer.

Where things are:

- `src/data/knowledge.js` — the knowledge base: short entries of facts about me
- `src/lib/search.js` — the keyword search over those entries
- `api/chat.js` — the server function (search, rules for the model, call to OpenRouter)
- `src/components/Chatbot.jsx` — the chat window

The knowledge base lives in `src/` but runs on the server. It is not sent to the visitor's browser.

### Run the chatbot on your computer

1. Make a free key at https://openrouter.ai
2. Copy `.env.example` to a new file called `.env.local` and put your key after the `=`.
   `.env.local` is ignored by git, so the key is never committed.
3. Run `npm run dev`. Vite also runs the `api` folder, so the chat works.

`npm run preview` only shows the website. The chat does not work there, because `/api/chat` is not running.

### On Vercel

Add the same variable (`OPENROUTER_API_KEY`) in the Vercel project settings under Environment
Variables, then redeploy. The key stays on the server and never appears in the website code.

The model is free, so it has a daily limit on requests. When it runs out, the chat tells the visitor
the assistant is not available and points to the Contact section.

## Other commands

- `npm run build` — makes the production version in the `dist` folder
- `npm run preview` — shows that production version locally
- `npm run lint` — checks the code for mistakes
