export interface ScreenRecordingResult {
  blob: Blob;
  objectUrl: string;
  durationSec: number;
  width: number;
  height: number;
}

export interface ActiveRecordingHandle {
  stop: () => Promise<ScreenRecordingResult>;
  stream: MediaStream;
}

export async function startLocalScreenRecording(
  includeMic: boolean
): Promise<ActiveRecordingHandle> {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
    throw new Error('Screen recording requires a modern desktop browser (Chrome, Edge, Safari or Firefox).');
  }

  const displayStream = await navigator.mediaDevices.getDisplayMedia({
    video: {
      frameRate: { ideal: 60, max: 60 },
    },
    audio: true,
  });

  let micStream: MediaStream | null = null;
  const tracks: MediaStreamTrack[] = [...displayStream.getTracks()];

  if (includeMic) {
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStream.getAudioTracks().forEach((t) => tracks.push(t));
    } catch {
      // Proceed with screen only if mic permission was declined
    }
  }

  // MediaRecorder keeps only the first audio track, so tab/system audio and mic are mixed into one.
  let mixer: AudioContext | null = null;
  const audioTracks = tracks.filter((t) => t.kind === 'audio');
  if (audioTracks.length > 1) {
    mixer = new AudioContext();
    const out = mixer.createMediaStreamDestination();
    for (const t of audioTracks) {
      mixer.createMediaStreamSource(new MediaStream([t])).connect(out);
    }
    await mixer.resume();
    tracks.splice(0, tracks.length, ...displayStream.getVideoTracks(), ...out.stream.getAudioTracks());
  }

  const combined = new MediaStream(tracks);
  const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
    ? 'video/webm;codecs=vp9,opus'
    : 'video/webm';

  const recorder = new MediaRecorder(combined, {
    mimeType,
    videoBitsPerSecond: 6_500_000,
  });

  const chunks: BlobPart[] = [];
  const startedAt = performance.now();

  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  let resolveStop: ((res: ScreenRecordingResult) => void) | null = null;
  const stopPromise = new Promise<ScreenRecordingResult>((resolve) => {
    resolveStop = resolve;
  });

  recorder.onstop = () => {
    const durationSec = Math.max(0.5, (performance.now() - startedAt) / 1000);
    const vTrack = displayStream.getVideoTracks()[0];
    const settings = vTrack?.getSettings();
    displayStream.getTracks().forEach((t) => t.stop());
    micStream?.getTracks().forEach((t) => t.stop());
    void mixer?.close();

    const blob = new Blob(chunks, { type: mimeType });
    const objectUrl = URL.createObjectURL(blob);
    resolveStop?.({
      blob,
      objectUrl,
      durationSec,
      width: settings?.width || 1920,
      height: settings?.height || 1080,
    });
  };

  // Stop gracefully if the user clicks the browser's built-in "Stop sharing" button
  displayStream.getVideoTracks()[0]?.addEventListener('ended', () => {
    if (recorder.state !== 'inactive') {
      recorder.stop();
    }
  });

  recorder.start(250);

  return {
    stream: combined,
    stop: () => {
      if (recorder.state !== 'inactive') {
        recorder.stop();
      }
      return stopPromise;
    },
  };
}
