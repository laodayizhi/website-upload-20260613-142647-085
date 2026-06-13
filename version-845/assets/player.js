import { H as Hls } from './hls.js';

var players = document.querySelectorAll('[data-player]');

players.forEach(function (player) {
  var video = player.querySelector('video');
  var cover = player.querySelector('[data-play-cover]');
  var status = player.querySelector('[data-player-status]');
  var source = player.dataset.videoSrc;
  var hlsInstance = null;
  var started = false;

  var setStatus = function (message) {
    if (status) {
      status.textContent = message;
    }
  };

  var attachSource = function () {
    if (!video || !source) {
      setStatus('当前影片播放源暂不可用');
      return Promise.reject(new Error('missing video source'));
    }

    if (started) {
      return video.play();
    }

    started = true;
    setStatus('正在加载高清播放源...');

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = source;
      return video.play();
    }

    if (Hls && Hls.isSupported()) {
      hlsInstance = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 90
      });

      hlsInstance.on(Hls.Events.ERROR, function (event, data) {
        if (data && data.fatal) {
          setStatus('播放源加载失败，请刷新页面后重试');
          if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
            hlsInstance.startLoad();
          } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
            hlsInstance.recoverMediaError();
          } else {
            hlsInstance.destroy();
          }
        }
      });

      hlsInstance.on(Hls.Events.MANIFEST_PARSED, function () {
        setStatus('播放源已就绪，正在开始播放');
        video.play().catch(function () {
          setStatus('浏览器限制了自动播放，请再次点击播放');
        });
      });

      hlsInstance.loadSource(source);
      hlsInstance.attachMedia(video);
      return Promise.resolve();
    }

    video.src = source;
    return video.play();
  };

  var start = function () {
    attachSource().then(function () {
      if (cover) {
        cover.classList.add('hidden');
      }
      setStatus('正在播放');
    }).catch(function () {
      setStatus('播放启动失败，请再次点击播放器');
    });
  };

  if (cover) {
    cover.addEventListener('click', start);
  }

  if (video) {
    video.addEventListener('play', function () {
      if (cover) {
        cover.classList.add('hidden');
      }
      setStatus('正在播放');
    });
    video.addEventListener('pause', function () {
      if (!video.ended) {
        setStatus('已暂停');
      }
    });
    video.addEventListener('ended', function () {
      setStatus('播放结束');
    });
  }

  window.addEventListener('beforeunload', function () {
    if (hlsInstance) {
      hlsInstance.destroy();
    }
  });
});
