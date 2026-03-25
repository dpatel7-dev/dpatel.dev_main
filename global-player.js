(function() {
  // === 0. SAFETY CHECK ===
  if (document.getElementById('player-wrapper')) return;

  // === 1. CONFIGURATION ===
  const playlist = [
    { title: "Weathergirl Cover", artist: "Chickening", src: "https://file.garden/aULOTZozbmOA1lAP/weathergirl%20-%2030%20Dollar%20Website%20cover-%5BAudioTrimmer.com%5D.mp3", cover: "https://p0.piqsels.com/preview/889/8/960/4k-wallpaper-atmosphere-cloud-formation-cloudiness.jpg" },
    { title: "The Normal Elevator", artist: "Rundown", src: "https://file.garden/aULOTZozbmOA1lAP/The%20Normal%20Elevator.mp3", cover: "https://i1.sndcdn.com/artworks-pIQHD8Gk0FBHeUVc-FjxuBg-t1080x1080.png" },
    { title: "See you again x From The Start x Alright x Shut up, my mom's calling mashup", artist: "ClotMusic", src: "https://file.garden/aULOTZozbmOA1lAP/mashupfire.mp3", cover: "https://i.ytimg.com/vi/k0CzeF7Q7jE/hqdefault.jpg? sqp=-oaymwEnCOADEI4CSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLDKhhY97DYSREzqUN6kmeejwx7hSQ" },    
    { title: "Clair De Lune", artist: "Claude Debussy", src: "https://file.garden/aULOTZozbmOA1lAP/Debussy%20-%20Clair%20de%20Lune%204.mp3", cover: "https://i.scdn.co/image/ab67616d0000b273f89378c903ddd22c27bd0416" }
  ];

  // === 2. INJECT CSS ===
  const style = document.createElement('style');
  style.innerHTML = `
  :root {
      --p-glass: rgba(20, 20, 20, 0.85);
      --p-border: rgba(255, 255, 255, 0.15);
      --p-active: #10b981;
      --p-text: #e4e4e7;
  }
  .mini-player-wrapper {
      position: fixed; 
      width: 320px; 
      height: 76px;
      background: var(--p-glass); 
      border-radius: 16px; 
      overflow: hidden;
      z-index: 2147483647;
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid var(--p-border);
      box-shadow: 0 10px 40px rgba(0,0,0,0.5);
      transition: width 0.3s cubic-bezier(0.22, 1, 0.36, 1), height 0.3s ease, border-radius 0.3s ease;
      display: flex; 
      flex-direction: column; 
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      user-select: none;
      cursor: grab;
      touch-action: none;
  }
  .mini-player-wrapper:active { cursor: grabbing; }
  
  /* EXPANDED / WIDE MODE */
  .mini-player-wrapper.expanded { width: 450px; }

  /* MINIMIZED MODE (The Hide Feature) */
  .mini-player-wrapper.minimized {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      border: 2px solid rgba(255,255,255,0.2);
  }
  /* When minimized, hide the internal content except the art */
  .mini-player-wrapper.minimized .mini-info,
  .mini-player-wrapper.minimized .mini-controls,
  .mini-player-wrapper.minimized .mini-progress-container,
  .mini-player-wrapper.minimized .player-bg {
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.1s;
  }
  /* When minimized, the art becomes the icon */
  .mini-player-wrapper.minimized .mini-art {
      position: absolute;
      top: 0; left: 0;
      width: 100%; height: 100%;
      border-radius: 50%;
      margin: 0;
      opacity: 1;
      z-index: 10;
  }

  /* Internal Layout */
  .player-bg {
      position: absolute; inset: 0; 
      background-size: cover; background-position: center;
      filter: blur(30px) opacity(0.3); 
      z-index: 0; pointer-events: none;
      transition: opacity 0.3s;
  }
  .player-content {
      position: relative; z-index: 1; 
      display: flex; align-items: center; justify-content: space-between;
      height: 100%; padding: 0 16px; gap: 12px;
      width: 100%; box-sizing: border-box;
  }
  .mini-art {
      width: 44px; height: 44px; 
      border-radius: 8px; object-fit: cover;
      box-shadow: 0 4px 12px rgba(0,0,0,0.2); 
      flex-shrink: 0; background: #222;
      pointer-events: none;
      transition: all 0.3s ease;
  }
  .mini-info { 
      flex: 1; min-width: 0; 
      display: flex; flex-direction: column; justify-content: center; align-items: center;
      overflow: hidden; text-align: center;
      pointer-events: none;
      transition: opacity 0.2s;
  }
  .mini-info h2 { font-size: 14px; margin: 0 0 2px 0; font-weight: 600; color: #fff; white-space: nowrap; }
  .mini-info p { font-size: 12px; color: #a1a1aa; margin: 0; white-space: nowrap; }
  
  .scrolling { 
      animation: scroll-text 8s linear infinite alternate; 
      text-align: left; align-self: flex-start; padding-left: 10px; 
  }
  @keyframes scroll-text { 0%, 15% { transform: translateX(0); } 85%, 100% { transform: translateX(var(--scroll-offset)); } }

  .mini-controls { display: flex; align-items: center; gap: 2px; flex-shrink: 0; transition: opacity 0.2s;}
  .control-btn { 
      background: none; border: none; color: #fff; 
      cursor: pointer; padding: 6px; 
      display: flex; align-items: center; justify-content: center;
      opacity: 0.8; transition: transform 0.2s, opacity 0.2s; 
      border-radius: 50%;
  }
  .control-btn:hover { opacity: 1; background: rgba(255,255,255,0.1); }
  .control-btn:active { transform: scale(0.92); }
  .control-btn.active { color: var(--p-active); opacity: 1; }
  
  .mini-progress-container { 
      position: absolute; bottom: 0; left: 0; width: 100%; height: 3px; 
      background: rgba(255,255,255,0.1); cursor: pointer; z-index: 2; 
      transition: opacity 0.2s;
  }
  .mini-progress-bar { 
      height: 100%; background: var(--p-active); width: 0%; 
      box-shadow: 0 0 10px rgba(16, 185, 129, 0.5);
  }

  /* MOBILE */
  @media (max-width: 600px) {
      .mini-player-wrapper:not(.minimized) { width: calc(100vw - 32px) !important; }
      .control-btn { padding: 8px; }
      #loop-btn { display: none; }
  }
  `;
  document.head.appendChild(style);

  // === 3. INJECT HTML ===
  const playerHTML = `
  <div class="mini-player-wrapper" id="player-wrapper">
      <div class="player-bg" id="player-bg"></div>
      <div class="player-content">
          <img src="" alt="Art" id="album-art" class="mini-art">
          <div class="mini-info">
              <h2 id="track-name">Loading...</h2>
              <p id="artist-name">Select a song</p>
          </div>
          <div class="mini-controls" id="controls-area">
              <button id="prev-btn" class="control-btn"><svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/></svg></button>
              <button id="play-btn" class="control-btn">
                  <svg id="play-icon" width="24" height="24" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                  <svg id="pause-icon" width="24" height="24" fill="currentColor" viewBox="0 0 24 24" style="display:none;"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
              </button>
              <button id="next-btn" class="control-btn"><svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg></button>
              <button id="loop-btn" class="control-btn"><svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46A7.93 7.93 0 0020 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74A7.93 7.93 0 004 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z"/></svg></button>
              <button id="min-btn" class="control-btn" title="Minimize"><svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><path d="M5 12h14v2H5z"/></svg></button>
              <button id="expand-btn" class="control-btn" title="Wide Mode"><svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 12h16M4 12l4-4m-4 4l4 4M20 12l-4-4m4 4l-4 4" /></svg></button>
          </div>
      </div>
      <div class="mini-progress-container" id="progress-container"><div class="mini-progress-bar" id="progress-bar"></div></div>
  </div>
  `;
  document.body.insertAdjacentHTML('beforeend', playerHTML);

  // === 4. LOGIC ===
  const STORAGE_KEY = 'mini_player_state_final'; 
  
  let songIndex = 0;
  let isLooping = false;
  let isMinimized = false;
  const audio = new Audio();
  audio.playsInline = true;
  
  const els = {
      wrapper: document.getElementById('player-wrapper'),
      playBtn: document.getElementById('play-btn'),
      playIcon: document.getElementById('play-icon'),
      pauseIcon: document.getElementById('pause-icon'),
      prevBtn: document.getElementById('prev-btn'),
      nextBtn: document.getElementById('next-btn'),
      loopBtn: document.getElementById('loop-btn'),
      minBtn: document.getElementById('min-btn'),
      expandBtn: document.getElementById('expand-btn'),
      progressBar: document.getElementById('progress-bar'),
      progressContainer: document.getElementById('progress-container'),
      trackName: document.getElementById('track-name'),
      artistName: document.getElementById('artist-name'),
      albumArt: document.getElementById('album-art'),
      playerBg: document.getElementById('player-bg')
  };

  // --- DRAG SYSTEM ---
  let isDragging = false;
  let hasMoved = false; // To distinguish click vs drag
  let dragOffset = { x: 0, y: 0 };

  function initPosition(savedPos) {
      if (savedPos) {
          els.wrapper.style.left = savedPos.left;
          els.wrapper.style.top = savedPos.top;
      } else {
          // Bottom Right Default
          els.wrapper.style.left = (window.innerWidth - 350) + 'px';
          els.wrapper.style.top = (window.innerHeight - 120) + 'px';
      }
  }

  function handleDragStart(e) {
      if (e.target.closest('.control-btn') || e.target.closest('.mini-progress-container')) return;
      isDragging = true;
      hasMoved = false;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      const rect = els.wrapper.getBoundingClientRect();
      dragOffset.x = clientX - rect.left;
      dragOffset.y = clientY - rect.top;
  }

  function handleDragMove(e) {
      if (!isDragging) return;
      e.preventDefault();
      hasMoved = true;
      
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      
      let newX = clientX - dragOffset.x;
      let newY = clientY - dragOffset.y;

      // Keep inside window
      const maxX = window.innerWidth - els.wrapper.offsetWidth;
      const maxY = window.innerHeight - els.wrapper.offsetHeight;
      
      els.wrapper.style.left = Math.max(0, Math.min(newX, maxX)) + 'px';
      els.wrapper.style.top = Math.max(0, Math.min(newY, maxY)) + 'px';
  }

  function handleDragEnd() {
      if (isDragging) {
          isDragging = false;
          saveState();
      }
  }

  els.wrapper.addEventListener('mousedown', handleDragStart);
  window.addEventListener('mousemove', handleDragMove);
  window.addEventListener('mouseup', handleDragEnd);
  els.wrapper.addEventListener('touchstart', handleDragStart, { passive: false });
  window.addEventListener('touchmove', handleDragMove, { passive: false });
  window.addEventListener('touchend', handleDragEnd);

  // --- MINIMIZE / CLICK LOGIC ---
  
  // If wrapper is clicked while minimized (and NOT dragged), un-minimize
  els.wrapper.addEventListener('click', (e) => {
      if (isMinimized && !hasMoved) {
          toggleMinimize(false);
      }
  });

  function toggleMinimize(forceState) {
      isMinimized = forceState !== undefined ? forceState : !isMinimized;
      if (isMinimized) {
          els.wrapper.classList.add('minimized');
      } else {
          els.wrapper.classList.remove('minimized');
          setTimeout(() => { checkOverflow(els.trackName); checkOverflow(els.artistName); }, 300);
      }
      saveState();
  }

  // --- AUDIO LOGIC ---

  function saveState() {
      const state = {
          index: songIndex,
          currentTime: audio.currentTime,
          isPlaying: !audio.paused,
          loop: isLooping,
          minimized: isMinimized,
          expanded: els.wrapper.classList.contains('expanded'),
          position: { left: els.wrapper.style.left, top: els.wrapper.style.top },
          timestamp: Date.now()
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function checkOverflow(element) {
      if(!element || isMinimized) return; // Don't calc if hidden
      element.classList.remove('scrolling');
      element.style.removeProperty('--scroll-offset');
      element.parentElement.style.justifyContent = 'center';
      
      setTimeout(() => {
          if (element.scrollWidth > element.parentElement.clientWidth) {
              element.style.setProperty('--scroll-offset', `-${element.scrollWidth - element.parentElement.clientWidth + 30}px`);
              element.parentElement.style.justifyContent = 'flex-start';
              element.classList.add('scrolling');
          }
      }, 100);
  }

  function loadSong(song) {
      if(!song) return;
      els.trackName.innerText = song.title;
      els.artistName.innerText = song.artist;
      if (!audio.src.includes(song.src)) audio.src = song.src;
      els.albumArt.src = song.cover || "https://via.placeholder.com/150";
      els.playerBg.style.backgroundImage = song.cover ? `url(${song.cover})` : 'none';
      checkOverflow(els.trackName);
      checkOverflow(els.artistName);
      
      if ('mediaSession' in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: song.title, artist: song.artist, artwork: [{ src: song.cover, sizes: '96x96', type: 'image/jpeg' }]
        });
      }
  }

  function togglePlay() {
      if (audio.paused) {
          audio.play().then(() => {
              els.playIcon.style.display = 'none';
              els.pauseIcon.style.display = 'block';
              saveState();
          }).catch(console.error);
      } else {
          audio.pause();
          els.playIcon.style.display = 'block';
          els.pauseIcon.style.display = 'none';
          saveState();
      }
  }

  function changeSong(dir) {
      songIndex = (songIndex + dir + playlist.length) % playlist.length;
      loadSong(playlist[songIndex]);
      audio.play();
      els.playIcon.style.display = 'none';
      els.pauseIcon.style.display = 'block';
      saveState();
  }

  // --- EVENTS ---
  els.playBtn.onclick = (e) => { e.stopPropagation(); togglePlay(); };
  els.prevBtn.onclick = (e) => { e.stopPropagation(); changeSong(-1); };
  els.nextBtn.onclick = (e) => { e.stopPropagation(); changeSong(1); };
  els.minBtn.onclick = (e) => { e.stopPropagation(); toggleMinimize(true); };
  
  els.loopBtn.onclick = (e) => {
      e.stopPropagation();
      isLooping = !isLooping;
      els.loopBtn.classList.toggle('active');
      saveState();
  };

  els.expandBtn.onclick = (e) => {
      e.stopPropagation();
      els.wrapper.classList.toggle('expanded');
      setTimeout(() => { checkOverflow(els.trackName); checkOverflow(els.artistName); }, 300);
      saveState();
  };

  audio.ontimeupdate = () => {
      if(audio.duration) els.progressBar.style.width = `${(audio.currentTime / audio.duration) * 100}%`;
  };
  audio.onended = () => isLooping ? (audio.currentTime=0, audio.play()) : changeSong(1);
  
  els.progressContainer.onclick = (e) => {
      e.stopPropagation();
      if(audio.duration) { audio.currentTime = (e.offsetX / els.progressContainer.clientWidth) * audio.duration; saveState(); }
  };
  
  window.addEventListener('beforeunload', saveState);
  setInterval(saveState, 3000);

  // === 5. INITIALIZATION ===
  const savedState = JSON.parse(localStorage.getItem(STORAGE_KEY));
  if (savedState) {
      songIndex = savedState.index || 0;
      isLooping = savedState.loop || false;
      if(isLooping) els.loopBtn.classList.add('active');
      if(savedState.expanded) els.wrapper.classList.add('expanded');
      
      initPosition(savedState.position);
      loadSong(playlist[songIndex]);
      audio.currentTime = savedState.currentTime || 0;
      
      if (savedState.minimized) toggleMinimize(true); // Restore minimized state
      
      if (savedState.isPlaying) {
           audio.play().then(() => {
              els.playIcon.style.display = 'none';
              els.pauseIcon.style.display = 'block';
           }).catch(() => {});
      }
  } else {
      initPosition(null);
      loadSong(playlist[0]);
  }
})();
//You may use the music player code as it is open-source, here is how to customize it!
//1. Find a song you want to use on youtube and then use a youtube to mp3 converter such as this one: https://cnvmp3.com/v51
//2. Get the mp3 version of your song and drag and drop it into your filegarden at filegarden.com 
//3. Get the link to your mp3 file and paste it under const playlist where it says src
//4. Optional: Rename the song to your choosing in const playlist where it says title, edit the artist under artist in const playlist, and edit the cover image in the cover section of const playlist
//Congrats you now have your custom playlist! 
//In order to use it you have to include the <script src="file-name.js"></script> tag (file-name should be the name of the javascript file you paste this in).