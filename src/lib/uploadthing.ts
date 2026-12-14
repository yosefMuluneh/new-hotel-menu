import { genUploader } from 'uploadthing/client'
import type { ourFileRouter } from '../../api/uploadthing'

export const { uploadFiles } = genUploader<typeof ourFileRouter>()
