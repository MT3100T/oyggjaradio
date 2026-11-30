const liveDirectory = 'https://live.fo/foeroyskar-utvarpsrasir/';
const midlar = 'https://stream-secure.midlar.fo/';
const streamFo = 'https://liveradio.stream.fo/listen/';
const kvfHls = 'https://play.kringvarp.fo/redirect/';
const kvfMp3 = 'https://live.kringvarp.fo/radio/_definst_/radio.stream/playlist.m3u8';
const kvfAac = kvfHls + 'radio/_definst_/smil:radio-skip.smil?type=m3u8';
const stations = [
  ['kvf', 'Kringvarp Føroya', 'KVF', 'Nyheder', 'Nyheder, kultur og sport', 'https://kvf.fo/webservice/player/utvarp-til-skip.php', kvfMp3, 'sage', kvfAac],
  ['fm1', 'FM1', 'FM1', 'Nyheder', 'Nyheder, debat og sport', 'https://fm1.fo/', midlar + 'fm1-128', 'blue'],
  ['vox', 'VoxPop', 'VOX', 'Musik', 'Pop og aktuelle hits', liveDirectory, midlar + 'voxpop-128', 'pink'],
  ['aldan', 'Aldan', 'AL', 'Musik', 'Tidligere Rás 2 · hits, nyheder og sport', 'https://www.aldan.fo/', 'https://streaming.radio.co/s4d14b9fcc/listen', 'sand'],
  ['lindin', 'Lindin', 'LI', 'Kristen radio', 'Kristen musik og udsendelser', 'http://lindinlow.stream.fo:8000/lindinlow', 'https://high.lindin.fo/', 'sage', 'https://low.lindin.fo/'],
  ['sjey', 'SJEY', 'SJ', 'Kristen radio', 'Kristen radio og bibellæsning', 'https://player.sjey.fo/', 'https://lurta.sjey.fo/high_mp3', 'pink'],
  ['nord', 'Norðlýsið', 'NÐ', 'Musik', 'Netradio fra Norðlýsið', 'https://nordlysid.fo/', 'https://liveradio.stream.fo/listen/nordlysid/web', 'sand'],
  ['stream', 'Stream.fo', 'ST', 'Musik', 'Musikradio fra Stream.fo', 'https://stream.fo/', streamFo + 'stream.fo/web', 'blue'],
  ['fm987', 'FM98,7', '98,7', 'Musik', 'Lokalradio fra Klaksvík', 'https://stream.fo/', streamFo + 'fm98,7/web', 'blue'],
  ['jolarasin', 'Jólarásin hjá Stream.fo', 'JÓL', 'Musik', 'Julemusik fra Stream.fo', 'https://stream.fo/', streamFo + 'jolarasin/high', 'pink'],
  ['kvf2', 'KVF2', 'K2', 'Specialkanaler', 'Ekstra lydkanal fra KVF', 'https://kvf.fo/netvarp', '', 'sage'],
  ['ting', 'Tingvarp', 'TG', 'Specialkanaler', 'Lyd fra Lagtingets møder', 'https://kvf.fo/webservice/player/tingradio.php', kvfHls + 'tingradio/_definst_/smil:tingradio.smil?type=m3u8', 'sand']
].map(([id, name, initials, category, description, website, stream, color, fallback]) =>
  ({id, name, initials, category, description, website, stream, color, fallback}));

const tvChannels = [
  ['tv-kvf1', 'KVF1', 'K1', 'Nyheder, kultur og færøske udsendelser', 'Se live hos KVF', 'https://kvf.fo/live/1', 'sage'],
  ['tv-kvf2', 'KVF2', 'K2', 'Kringvarp Føroyas anden tv-kanal', 'Se live hos KVF', 'https://kvf.fo/live/2', 'blue'],
  ['tv-extra', 'KVF Extra', 'K+', 'Ekstra udsendelser, når kanalen sender', 'Åbn hos KVF', 'https://kvf.fo/live/3', 'blue'],
  ['tv-ting', 'Tingvarp', 'TV', 'Møder og debatter fra Lagtinget', 'Se live hos KVF', 'https://kvf.fo/live/tingvarp', 'sand'],
  ['tv-iktus', 'IKTUS', 'IK', 'Kristent tv med færøske udsendelser', 'Se udsendelser', 'https://www.youtube.com/channel/UCorcqF_3m9SMwJMjgeRCXbA', 'pink']
].map(([id, name, initials, description, action, website, color]) =>
  ({id, name, initials, description, action, website, color}));

const byId = id => document.getElementById(id);
const grid = byId('grid');
const search = byId('search');
const tvGrid = byId('tv-grid');
const tvSearch = byId('tv-search');
const saved = byId('saved');
const audio = byId('audio');
const player = byId('player');
const toggle = byId('toggle');
const status = byId('status');
const categories = document.querySelectorAll('[data-filter]');
const storageKey = 'oyggjar-radio-favorites';
let favorites = new Set();
try {
  const stored = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(stored)) favorites = new Set(stored.map(id => id === 'ras2' ? 'aldan' : id));
} catch {}
let filter = 'Alle';
let favoritesOnly = false;
let station = null;
let hls = null;
let stopKvf = null;
let kvfReserveContext = null;
let pending = false;
let failed = false;
let generation = 0;
let timeout = null;
let playerMessage = '';

function normalize(value) {
  return value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')
    .replaceAll('ð', 'd').replaceAll('ø', 'o').replaceAll('æ', 'ae');
}

function favoriteButton(item) {
  const liked = favorites.has(item.id);
  return '<button class="favorite" data-action="favorite" data-key="favorite-' + item.id +
    '" aria-label="' + t('Favorit') + ': ' + item.name + '" aria-pressed="' + liked + '">' +
    (liked ? '♥' : '♡') + '</button>';
}

function toggleFavorite(id) {
  if (favorites.has(id)) favorites.delete(id);
  else favorites.add(id);
  try { localStorage.setItem(storageKey, JSON.stringify([...favorites])); } catch {}
  render();
}

function renderTV() {
  const query = normalize(tvSearch.value.trim());
  const matches = tvChannels.filter(item => (!favoritesOnly || favorites.has(item.id)) &&
    normalize([item.name, item.initials, item.description, item.action, t(item.description), t(item.action)].join(' ')).includes(query));
  byId('tv-count').textContent = matches.length === 1 ? t('1 tv-kanal') : matches.length + ' ' + t('tv-kanaler');
  byId('tv-empty').hidden = matches.length !== 0;
  byId('tv-empty').textContent = favoritesOnly && !tvChannels.some(item => favorites.has(item.id))
    ? t('Tryk på hjertet ved en tv-kanal for at gemme den her.')
    : t('Ingen tv-kanaler matcher din søgning.');
  const focused = tvGrid.contains(document.activeElement) && document.activeElement.dataset.key;
  tvGrid.innerHTML = matches.map(item =>
    '<article class="card tv-card ' + item.color + '" data-id="' + item.id + '">' +
    '<span class="monogram" aria-hidden="true">' + item.initials + '</span><div><h3>' + item.name +
    '</h3><p>' + t(item.description) + '</p><a href="' + item.website + '" aria-label="' + t(item.action) +
    ' · ' + item.name + '" target="_blank" rel="noopener">' + t(item.action) + '</a></div>' +
    favoriteButton(item) + '</article>').join('');
  if (focused) {
    const target = tvGrid.querySelector('[data-key="' + focused + '"]');
    (target || saved).focus({preventScroll: true});
  }
}

function render() {
  const query = normalize(search.value.trim());
  const matches = stations.filter(item =>
    (!favoritesOnly || favorites.has(item.id)) &&
    (filter === 'Alle' || filter === item.category) &&
    normalize([item.name, item.initials, item.description, item.category, t(item.description), t(item.category)].join(' ')).includes(query));
  byId('count').textContent = matches.length === 1 ? t('1 station') : matches.length + ' ' + t('stationer');
  byId('empty').hidden = matches.length !== 0;
  byId('empty').textContent = favoritesOnly && !stations.some(item => favorites.has(item.id))
    ? t('Tryk på hjertet ved en station for at gemme den her.')
    : t('Ingen stationer matcher din søgning.');
  const focused = grid.contains(document.activeElement) && document.activeElement.dataset.key;
  grid.innerHTML = matches.map(item => {
    const active = station?.id === item.id;
    const running = active && !failed && (pending || stopKvf || !audio.paused);
    const play = item.stream
      ? '<button class="round" data-action="play" data-key="play-' + item.id + '" aria-label="' +
        t(running ? 'Sæt på pause' : 'Afspil') + ': ' + item.name + '"><span aria-hidden="true" class="' +
        (running ? 'pause-icon' : 'play-icon') + '"></span></button>'
      : '<a class="round" href="' + item.website + '" target="_blank" rel="noopener" title="' + t('Åbn lytterlink') + '" aria-label="' + t('Åbn lytterlink') + ' · ' + item.name + '"><span class="link-icon" aria-hidden="true">↗</span></a>';
    return '<article class="card ' + item.color + (active ? ' active' : '') + '" data-id="' + item.id + '">' +
      '<span class="monogram" aria-hidden="true">' + item.initials + '</span><div><h3>' + item.name +
      '</h3><p>' + t(item.description) + '</p></div><div class="card-actions">' + play +
      favoriteButton(item) + '</div></article>';
  }).join('');
  if (focused) {
    const target = grid.querySelector('[data-key="' + focused + '"]');
    if (target) target.focus({preventScroll: true});
    else if (favoritesOnly) saved.focus({preventScroll: true});
  }
  renderTV();
}

function playerState(message) {
  playerMessage = message;
  status.textContent = t(message);
  const running = !failed && (pending || stopKvf || !audio.paused);
  toggle.setAttribute('aria-label', t(running ? 'Sæt på pause' : 'Afspil'));
  toggle.firstElementChild.className = running ? 'pause-icon' : 'play-icon';
  render();
}

function clearAudio() {
  generation += 1;
  pending = false;
  clearTimeout(timeout);
  if (kvfReserveContext) {
    kvfReserveContext.close().catch(() => {});
    kvfReserveContext = null;
  }
  if (stopKvf) {
    stopKvf();
    stopKvf = null;
  }
  if (hls) {
    hls.destroy();
    hls = null;
  }
  audio.pause();
  audio.removeAttribute('src');
  audio.load();
}

function playbackError(ticket) {
  if (ticket !== generation || failed || !station) return;
  if (station.fallback && (pending || station.id === 'kvf')) {
    const context = kvfReserveContext;
    kvfReserveContext = null;
    const nextStream = station.fallback;
    startStation({...station, stream: nextStream, fallback: nextStream === kvfAac ? kvfMp3 : null}, context);
    return;
  }
  failed = true;
  clearAudio();
  playerState(station.id === 'kvf'
    ? 'KVFs lyd kunne ikke startes. Tryk på Afspil for at prøve igen.'
    : 'Kunne ikke afspille. Prøv lytterlinket.');
}

function playStation(item) {
  if (station?.id === item.id && !failed && (pending || stopKvf || !audio.paused)) {
    clearAudio();
    playerState('Sat på pause');
    return;
  }
  startStation(item);
}

function startStation(item, reserveContext = null) {
  clearAudio();
  station = item;
  failed = false;
  pending = true;
  const ticket = generation;
  byId('current').textContent = item.name;
  byId('external').href = item.website;
  byId('external').hidden = item.id === 'kvf';
  player.hidden = false;
  document.body.classList.add('has-player');
  playerState('Forbinder …');
  timeout = setTimeout(() => playbackError(ticket), 15000);
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (item.fallback && reserveContext) {
    kvfReserveContext = reserveContext;
  } else if (item.id === 'kvf' && item.fallback && AudioContext) {
    try {
      // Unlock the MP3 reserve while the user's Play gesture is still active.
      kvfReserveContext = new AudioContext();
      kvfReserveContext.resume().catch(() => {});
    } catch {}
  }
  if (item.stream === kvfMp3 && !item.fallback && AudioContext) {
    try {
      stopKvf = playKvfAudio(item.stream, () => {
        if (ticket !== generation || !pending) return;
        pending = false;
        clearTimeout(timeout);
        playerState('Spiller live');
      }, () => playbackError(ticket), reserveContext);
      return;
    } catch {
      // Try the regular media player if Web Audio could not start.
    }
  }
  const startAudio = () => {
    if (ticket === generation) audio.play().catch(() => playbackError(ticket));
  };
  const isHls = item.stream.includes('.m3u8') || new URL(item.stream, location.href).searchParams.get('type') === 'm3u8';
  if (isHls && (item.id === 'kvf' || !audio.canPlayType('application/vnd.apple.mpegurl')) && window.Hls?.isSupported()) {
    hls = new window.Hls(item.id === 'kvf'
      ? {enableWorker: false, lowLatencyMode: false, liveSyncDurationCount: 5, liveMaxLatencyDurationCount: 9}
      : {enableWorker: false});
    hls.on(window.Hls.Events.ERROR, (_, data) => {
      if (data.fatal) playbackError(ticket);
    });
    hls.on(window.Hls.Events.MEDIA_ATTACHED, () => {
      if (ticket !== generation) return;
      hls.loadSource(item.stream);
    });
    hls.on(window.Hls.Events.MANIFEST_PARSED, () => {
      if (audio.paused) startAudio();
    });
    hls.attachMedia(audio);
  } else {
    audio.src = item.stream;
    startAudio();
  }
}

audio.addEventListener('playing', () => {
  if (!station || failed || audio.paused) return;
  pending = false;
  clearTimeout(timeout);
  playerState('Spiller live');
});
audio.addEventListener('waiting', () => {
  if (!station || failed || audio.paused) return;
  const ticket = generation;
  clearTimeout(timeout);
  timeout = setTimeout(() => playbackError(ticket), 15000);
  playerState('Forbinder …');
});
audio.addEventListener('error', () => {
  if (audio.error) playbackError(generation);
});
audio.addEventListener('ended', () => {
  if (station) playbackError(generation);
});
toggle.addEventListener('click', () => {
  if (station) playStation(stations.find(item => item.id === station.id));
});
byId('close').addEventListener('click', () => {
  const previous = station;
  clearAudio();
  station = null;
  player.hidden = true;
  document.body.classList.remove('has-player');
  render();
  grid.querySelector('[data-key="play-' + previous?.id + '"]')?.focus({preventScroll: true});
});

grid.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const item = stations.find(entry => entry.id === button.closest('article').dataset.id);
  if (button.dataset.action === 'play') {
    playStation(item);
    return;
  }
  toggleFavorite(item.id);
});
tvGrid.addEventListener('click', event => {
  const button = event.target.closest('[data-action="favorite"]');
  if (button) toggleFavorite(button.closest('article').dataset.id);
});
tvSearch.addEventListener('input', renderTV);
search.addEventListener('input', render);
categories.forEach(button => button.addEventListener('click', () => {
  filter = button.dataset.filter;
  categories.forEach(category => category.setAttribute('aria-pressed', String(category === button)));
  render();
}));
saved.addEventListener('click', () => {
  favoritesOnly = !favoritesOnly;
  saved.setAttribute('aria-pressed', String(favoritesOnly));
  if (favoritesOnly) {
    filter = 'Alle';
    search.value = '';
    tvSearch.value = '';
    categories.forEach(category => category.setAttribute('aria-pressed', String(category.dataset.filter === filter)));
  }
  render();
  const hasRadioFavorites = stations.some(item => favorites.has(item.id));
  const hasTVFavorites = tvChannels.some(item => favorites.has(item.id));
  byId(favoritesOnly && hasTVFavorites && !hasRadioFavorites ? 'tv' : 'stationer').scrollIntoView();
});
byId('language').addEventListener('change', event => {
  language = event.target.value;
  try { localStorage.setItem(languageKey, language); } catch {}
  applyLanguage();
  playerState(playerMessage);
});
applyLanguage();
render();
