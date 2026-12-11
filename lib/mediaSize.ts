export interface MediaSize {
  width: number
  height: number
  durationMs?: number
}

function imageSize(url: string): Promise<MediaSize | null> {
  return new Promise(resolve => {
    const img = new Image()
    img.onload = (): void => resolve({ width: img.naturalWidth, height: img.naturalHeight })
    img.onerror = (): void => resolve(null)
    img.src = url
  })
}

function videoSize(url: string): Promise<MediaSize | null> {
  return new Promise(resolve => {
    const video = document.createElement('video')
    video.preload = 'metadata'
    video.onloadedmetadata = (): void =>
      resolve({
        width: video.videoWidth,
        height: video.videoHeight,
        durationMs: Math.round(video.duration * 1000),
      })
    video.onerror = (): void => resolve(null)
    video.src = url
  })
}

/** Reads pixel size (and video length) in the browser. Null when unreadable. */
export async function readMediaSize(file: File): Promise<MediaSize | null> {
  const url = URL.createObjectURL(file)
  try {
    return file.type.startsWith('video/') ? await videoSize(url) : await imageSize(url)
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** Loads a link in the browser and reads its size; null when it isn't an image/video. */
export function measureUrl(url: string, video: boolean): Promise<MediaSize | null> {
  return video ? videoSize(url) : imageSize(url)
}
