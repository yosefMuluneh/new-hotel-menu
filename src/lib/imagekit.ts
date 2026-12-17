import { upload } from '@imagekit/javascript'

type UploadAuth = {
  token: string
  expire: number
  signature: string
  publicKey: string
}

async function getUploadAuth(): Promise<UploadAuth> {
  const response = await fetch('/api/imagekit-auth', {
    method: 'GET',
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  })

  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: string } | null
    throw new Error(body?.error || 'Could not prepare image upload. Please try again.')
  }

  return response.json() as Promise<UploadAuth>
}

export async function uploadMenuImage(file: File): Promise<string> {
  const auth = await getUploadAuth()
  const result = await upload({
    file,
    fileName: file.name,
    ...auth,
    folder: '/hotel-menu',
    useUniqueFileName: true,
    isPrivateFile: false,
    tags: ['hotel-menu'],
  })

  if (!result.url) {
    throw new Error('ImageKit completed the upload but did not return an image URL.')
  }

  return result.url
}
