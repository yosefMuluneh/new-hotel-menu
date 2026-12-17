import { createHmac, randomUUID } from 'node:crypto'

type ApiRequest = { method?: string }
type ApiResponse = {
  setHeader: (name: string, value: string) => void
  status: (code: number) => ApiResponse
  json: (body: unknown) => void
}

export default function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Cache-Control', 'no-store, max-age=0')

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed.' })
  }

  const publicKey = process.env.IMAGEKIT_PUBLIC_KEY
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY

  if (!publicKey || !privateKey) {
    return res.status(500).json({ error: 'ImageKit is not configured on the server.' })
  }

  const token = randomUUID()
  const expire = Math.floor(Date.now() / 1000) + 30 * 60
  const signature = createHmac('sha1', privateKey)
    .update(token + expire)
    .digest('hex')

  return res.status(200).json({ token, expire, signature, publicKey })
}
