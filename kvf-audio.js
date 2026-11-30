// KVF's live playlist contains individually decodable MP3 segments.
function playKvfAudio(playlistUrl, onPlaying, onError, reserveContext) {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  const context = reserveContext || new AudioContext();
  const controller = new AbortController();
  const {signal} = controller;
  let timer;
  let nextStart = 0;
  let lastSequence = null;
  let lastAudio = Date.now();

  async function get(url) {
    const response = await fetch(url, {signal, cache: 'no-store'});
    if (!response.ok) throw new Error('KVF audio is unavailable');
    return response;
  }

  function entries(playlist) {
    return playlist.split(/\r?\n/).map(line => line.trim())
      .filter(line => line && !line.startsWith('#'));
  }

  async function poll() {
    if (signal.aborted) return;
    try {
      const response = await get(playlistUrl);
      const playlist = await response.text();
      const first = Number(playlist.match(/^#EXT-X-MEDIA-SEQUENCE:(\d+)\s*$/m)?.[1]);
      if (!Number.isSafeInteger(first)) throw new Error('Invalid KVF playlist');
      const segments = entries(playlist).map((path, index) => ({
        url: new URL(path, response.url).href,
        sequence: first + index
      })).slice(-4).filter(segment => lastSequence === null || segment.sequence > lastSequence);

      const buffers = await Promise.all(segments.map(async segment => {
        const response = await get(segment.url);
        return context.decodeAudioData(await response.arrayBuffer());
      }));
      if (signal.aborted) return;

      for (const buffer of buffers) {
        const source = context.createBufferSource();
        source.buffer = buffer;
        source.connect(context.destination);
        source.onended = () => source.disconnect();
        if (nextStart < context.currentTime) nextStart = context.currentTime + 0.08;
        source.start(nextStart);
        nextStart += buffer.duration;
      }
      if (segments.length) {
        lastSequence = segments.at(-1).sequence;
        lastAudio = Date.now();
        onPlaying();
      }
    } catch {
      if (signal.aborted) return;
      // A segment can expire at the live edge. Refresh the playlist before giving up.
    }
    if (signal.aborted) return;
    if (Date.now() - lastAudio >= 12000) onError();
    else timer = setTimeout(poll, 650);
  }

  context.resume().then(async () => {
    const response = await get(playlistUrl);
    const variant = entries(await response.text())[0];
    if (!variant) throw new Error('No KVF radio playlist');
    playlistUrl = new URL(variant, response.url).href;
    await poll();
  }).catch(() => {
    if (!signal.aborted) onError();
  });

  return () => {
    controller.abort();
    clearTimeout(timer);
    context.close().catch(() => {});
  };
}
