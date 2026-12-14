import { streetBySlug } from '../data/streets'

export const MAX_BYTES = 8 * 1024 * 1024
const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

export type UploadCheck =
  | { ok: true; file: File; street: string; year: string; credit: string; ext: string }
  | { ok: false; error: string }

const clean = (v: FormDataEntryValue | null, max: number) =>
  typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, '').trim().slice(0, max) : ''

export function checkUpload(form: FormData): UploadCheck {
  const file = form.get('file')
  if (!(file instanceof File)) return { ok: false, error: 'Tiada gambar.' }
  const ext = TYPES[file.type]
  if (!ext) return { ok: false, error: 'Hanya JPEG, PNG atau WebP.' }
  if (file.size === 0 || file.size > MAX_BYTES) return { ok: false, error: 'Saiz gambar tidak sah (had 8 MB).' }
  if (form.get('consent') !== 'yes') return { ok: false, error: 'Sila sahkan kebenaran.' }
  const street = clean(form.get('street'), 80)
  if (!streetBySlug(street)) return { ok: false, error: 'Jalan tidak dikenali.' }
  return { ok: true, file, street, year: clean(form.get('year'), 20), credit: clean(form.get('credit'), 60), ext }
}

// R2 keys we create: <pending|approved>/<street-slug>/<uuid>.<ext>
export const validKey = (k: string, prefix: 'pending/' | 'approved/') =>
  k.startsWith(prefix) && /^[a-z]+\/[a-z0-9-]+\/[0-9a-f-]{36}\.(jpg|png|webp)$/.test(k)
