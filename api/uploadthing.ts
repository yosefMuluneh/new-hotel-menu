import { createRouteHandler, createUploadthing, type FileRouter } from 'uploadthing/server'

const f = createUploadthing()

export const ourFileRouter = {
  menuImage: f(
    {
      image: {
        maxFileSize: '4MB',
        maxFileCount: 1,
      },
    },
    // The menu only needs the uploaded file URL; don't hold the client
    // save flow open while UploadThing returns optional callback data.
    { awaitServerData: false },
  ).onUploadComplete(async ({ file }) => ({ url: file.ufsUrl })),
} satisfies FileRouter

const handler = createRouteHandler({
  router: ourFileRouter,
  config: {
    logLevel: 'Debug',
    logFormat: 'json',
  },
})

// Vercel runs this endpoint on its Edge runtime, which supports the Fetch API
// used by UploadThing's framework-agnostic server adapter.
export const config = { runtime: 'edge' }
export default handler
