import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// DEV ONLY: makes "npm run dev" also run the files in the api folder, the same way
// Vercel does online. Without this, /api/chat would not exist on your computer.
// It does not change the website that visitors see.
function apiDev() {
  return {
    name: 'api-dev',
    configureServer(server) {
      // read .env.local (your local key file) so the api files can use process.env
      const env = loadEnv('development', process.cwd(), '')
      for (const [key, value] of Object.entries(env)) {
        if (!(key in process.env)) process.env[key] = value
      }

      server.middlewares.use(async (req, res, next) => {
        // only handle addresses that start with /api/
        const match = req.url.split('?')[0].match(/^\/api\/([a-z0-9-]+)$/)
        if (!match) return next()

        // read the body of the request and turn it into an object
        const chunks = []
        for await (const chunk of req) chunks.push(chunk)
        const raw = Buffer.concat(chunks).toString()
        try {
          req.body = raw ? JSON.parse(raw) : undefined
        } catch {
          req.body = undefined
        }

        // small helpers that Vercel also gives to its functions
        res.status = (code) => {
          res.statusCode = code
          return res
        }
        res.json = (data) => {
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(data))
        }

        try {
          const module = await server.ssrLoadModule(`/api/${match[1]}.js`)
          await module.default(req, res)
        } catch (error) {
          console.error(error)
          res.status(500).json({ error: 'The api file could not run.' })
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    babel({ presets: [reactCompilerPreset()] }),
    apiDev(),
  ],
})
