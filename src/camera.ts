// Webcam manager — feeds the doppelgänger / reflection engine.
class CameraManager {
  video: HTMLVideoElement | null = null;
  active = false;

  async enable(): Promise<boolean> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 240, facingMode: "user" },
        audio: false,
      });
      const v = document.createElement("video");
      v.srcObject = stream;
      v.muted = true;
      v.playsInline = true;
      await v.play();
      this.video = v;
      this.active = true;
      return true;
    } catch {
      this.active = false;
      return false;
    }
  }
}

export const cam = new CameraManager();
