export async function setupCamera(video: HTMLVideoElement): Promise<void> {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
    audio: false,
  })
  video.srcObject = stream
  return new Promise((resolve) => {
    video.onloadedmetadata = () => { video.play(); resolve() }
  })
}
