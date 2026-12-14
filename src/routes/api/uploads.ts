import { createFileRoute } from '@tanstack/react-router'
import { env } from 'cloudflare:workers'
import { checkUpload } from '../../lib/upload'

// Crowdsourced street photos. Stored in R2 under pending/ until KJ approves them.
// Nothing here is shown publicly. EXIF/GPS stripping happens in the review step.
export const Route = createFileRoute('/api/uploads')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const bucket = (env as { UPLOADS?: R2Bucket }).UPLOADS
        if (!bucket) return json({ error: 'Muat naik belum dibuka.' }, 503)
        let form: FormData
        try {
          form = await request.formData()
        } catch {
          return json({ error: 'Borang tidak sah.' }, 400)
        }
        const res = checkUpload(form)
        if (!res.ok) return json({ error: res.error }, 400)
        const { file, street, year, credit, ext } = res
        const key = `pending/${street}/${crypto.randomUUID()}.${ext}`
        await bucket.put(key, file.stream(), {
          httpMetadata: { contentType: file.type },
          customMetadata: {
            street,
            year,
            credit,
            licence: 'CC BY-SA 4.0',
            consent: 'yes',
            received: new Date().toISOString(),
          },
        })
        return json({ ok: true }, 202)
      },
    },
  },
})

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })
}
