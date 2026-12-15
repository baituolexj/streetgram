/** The YouTube video id from a youtube.com/shorts/ID, watch?v=ID or youtu.be/ID link. */
export function ytId(url: string): string | null {
  const m = url.match(/(?:shorts\/|youtu\.be\/|[?&]v=)([A-Za-z0-9_-]{11})/)
  return m ? m[1] : null
}
