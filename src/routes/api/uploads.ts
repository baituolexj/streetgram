import { createFileRoute } from '@tanstack/react-router'
import { stripImageMetadata } from '../../lib/exif'
import { checkUpload } from '../../lib/upload'
import { cfEnv, json, turnstileOk } from '../../lib/photos.server'

// Crowdsourced street photos. Stored in R2 under pending/ until approved at /admin.
// EXIF/GPS/XMP metadata is stripped here before writing to R2.
export const Route = createFileRoute('/api/uploads')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const ip = request.headers.get('cf-connecting-ip')
        if (cfEnv.UPLOAD_LIMITER) {
          const { success } = await cfEnv.UPLOAD_LIMITER.limit({ key: ip || 'anon' })
          if (!success) return json({ error: 'Terlalu banyak muat naik. Cuba sebentar lagi.' }, 429)
        }
        const bucket = cfEnv.UPLOADS
        if (!bucket) return json({ error: 'Muat naik belum dibuka.' }, 503)
        let form: FormData
        try {
          form = await request.formData()
        } catch {
          return json({ error: 'Borang tidak sah.' }, 400)
        }
        const token = form.get('cf-turnstile-response')
        if (!(await turnstileOk(typeof token === 'string' ? token : null, ip)))
          return json({ error: 'Pengesahan gagal. Cuba lagi.' }, 403)
        const res = checkUpload(form)
        if (!res.ok) return json({ error: res.error }, 400)
        const { file, street, year, credit, ext } = res
        const cleanBytes = stripImageMetadata(new Uint8Array(await file.arrayBuffer()), file.type)
        const key = `pending/${street}/${crypto.randomUUID()}.${ext}`
        await bucket.put(key, cleanBytes, {
          httpMetadata: { contentType: file.type },
          customMetadata: { street, year, credit, licence: 'CC BY-SA 4.0', consent: 'yes', received: new Date().toISOString() },
        })
        return json({ ok: true }, 202)
      },
    },
  },
})
