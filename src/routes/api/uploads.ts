import { createFileRoute } from '@tanstack/react-router'
import { checkUpload } from '../../lib/upload'
import { cfEnv, json, turnstileOk } from '../../lib/photos.server'

// Crowdsourced street photos. Stored in R2 under pending/ until approved at /admin.
// EXIF/GPS is not stripped here: the reviewer must check before approving (see docs/HANDOFF).
export const Route = createFileRoute('/api/uploads')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const bucket = cfEnv.UPLOADS
        if (!bucket) return json({ error: 'Muat naik belum dibuka.' }, 503)
        let form: FormData
        try {
          form = await request.formData()
        } catch {
          return json({ error: 'Borang tidak sah.' }, 400)
        }
        const token = form.get('cf-turnstile-response')
        if (!(await turnstileOk(typeof token === 'string' ? token : null, request.headers.get('cf-connecting-ip'))))
          return json({ error: 'Pengesahan gagal. Cuba lagi.' }, 403)
        const res = checkUpload(form)
        if (!res.ok) return json({ error: res.error }, 400)
        const { file, street, year, credit, ext } = res
        const key = `pending/${street}/${crypto.randomUUID()}.${ext}`
        await bucket.put(key, file.stream(), {
          httpMetadata: { contentType: file.type },
          customMetadata: { street, year, credit, licence: 'CC BY-SA 4.0', consent: 'yes', received: new Date().toISOString() },
        })
        return json({ ok: true }, 202)
      },
    },
  },
})
