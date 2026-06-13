import { H as Hls } from './hls-dru42stk.js';

const players = document.querySelectorAll('[data-player]');

players.forEach((shell) => {
  const video = shell.querySelector('video');
  const startButton = shell.querySelector('[data-player-start]');
  const source = shell.dataset.source;
  let started = false;
  let hlsInstance = null;

  if (!video || !source) {
    return;
  }

  const load = () => {
    if (started) {
      video.play().catch(() => {});
      return;
    }

    started = true;
    video.controls = true;

    if (startButton) {
      startButton.classList.add('is-hidden');
    }

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = source;
      video.play().catch(() => {});
      return;
    }

    if (Hls.isSupported()) {
      hlsInstance = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 90
      });
      hlsInstance.loadSource(source);
      hlsInstance.attachMedia(video);
      hlsInstance.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => {});
      });
      hlsInstance.on(Hls.Events.ERROR, (event, data) => {
        if (data && data.fatal && hlsInstance) {
          if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
            hlsInstance.startLoad();
          } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
            hlsInstance.recoverMediaError();
          } else {
            hlsInstance.destroy();
            hlsInstance = null;
          }
        }
      });
    }
  };

  if (startButton) {
    startButton.addEventListener('click', load);
  }

  video.addEventListener('click', () => {
    if (!started) {
      load();
    }
  });
});
