// =======================
// GLOBAL PLAYLIST STATE
// =======================
let playlist = [];
let playlistIndex = 0;

const audio = document.getElementById("global-audio");
const nowPlaying = document.getElementById("now-playing");
const rabbitPlay = `(♥ ♥)`;
const rabbitPause = `(x x)`;



// =======================
// PAGE LOADING + FADE
// =======================
async function loadPage(page) {
  const content = document.getElementById("content");

  // Fade OUT old content
  content.classList.remove("loaded");

  // Wait for fade-out animation
  await new Promise(r => setTimeout(r, 150));

  // Load new page HTML
  const res = await fetch(`pages/${page}.html`);
  const html = await res.text();
  content.innerHTML = html;

  // Fade IN new content
  requestAnimationFrame(() => {
    content.classList.add("loaded");
  });

  // Reconnect buttons & logic
  initTrackButtons();
}


// =======================
// SPA Navigation
// =======================
function navigate(page) {
  history.pushState({ page }, "", `#${page}`);
  loadPage(page);
}

window.onpopstate = () => {
  const page = location.hash.replace("#", "") || "home";
  loadPage(page);
};

// Initial page
const startPage = location.hash.replace("#", "") || "home";
loadPage(startPage);


// =======================
// RANDOM QUOTES
// =======================
function loadRandomQuote() {
  const quotes = [
    "Certified Hood Classic",
    "I'm Derek and I can sing high.",
    "I thought hurricane season was over!",
    "Its okay, he saw it on the television.",
    "Just waking up in the morning gotta thank God",
  ];

  const el = document.getElementById("random-quote");
  if (el) {
    el.textContent = quotes[Math.floor(Math.random() * quotes.length)];
  }
}


// =======================
// PLAYLIST + AUDIO LOGIC
// =======================

function playFromPlaylist() {
  if (playlistIndex >= playlist.length) return;

  const track = playlist[playlistIndex];
  const playPauseBtn = document.getElementById("play-pause");


  audio.src = track.src;
  audio.play();
  nowPlaying.textContent = "Now playing: " + track.title;

  // HIGHLIGHT CURRENT TRACK
  const buttons = document.querySelectorAll(".play-track");
  buttons.forEach(btn => btn.classList.remove("current-track"));
  if (buttons[playlistIndex]) {
    buttons[playlistIndex].classList.add("current-track");
  }
  // Update play/pause button icon
  if (audio.paused) {
    playPauseBtn.textContent = rabbitPause;
  } else {
    playPauseBtn.textContent = rabbitPlay;
  }


}

// =======================
// ACTIVATE BUTTONS IN PAGE
// =======================
function initTrackButtons() {
  const trackButtons = document.querySelectorAll(".play-track");

  // Click-to-play with playlist building
  trackButtons.forEach((btn, index) => {
    btn.addEventListener("click", () => {

      // Build playlist from all ".play-track" buttons currently visible on this page
      playlist = [...trackButtons].map(b => ({
        src: b.dataset.src,
        title: b.dataset.title || "Unknown track"
      }));

      playlistIndex = index; // Start from clicked track
      playFromPlaylist();
    });
  });

  // Page navigation links
  document.querySelectorAll("[data-page]").forEach(link => {
    link.addEventListener("click", e => {
      e.preventDefault();
      navigate(link.dataset.page);
    });
  });

  // Load quote on home page only
  const currentPage = location.hash.replace("#", "") || "home";
  if (currentPage === "home") {
    loadRandomQuote();
  }
}
// =======================
// SKIP / BACK BUTTONS
// =======================
document.getElementById("next-track").addEventListener("click", () => {
  playlistIndex++;
  if (playlistIndex >= playlist.length) playlistIndex = playlist.length - 1;
  playFromPlaylist();
});

document.getElementById("prev-track").addEventListener("click", () => {
  playlistIndex--;
  if (playlistIndex < 0) playlistIndex = 0;
  playFromPlaylist();
});

// =======================
// PLAY / PAUSE BUTTON
// =======================
const playPauseBtn = document.getElementById("play-pause");

playPauseBtn.addEventListener("click", () => {
  if (audio.paused) {
    audio.play();
    playPauseBtn.textContent = rabbitPlay;
  } else {
    audio.pause();
    playPauseBtn.textContent = rabbitPause;
  }
});


// Keep UI in sync if track ends
audio.addEventListener("ended", () => {
  playPauseBtn.textContent = "▶️";
});


// TIMELINE LOGIC

const timeline = document.getElementById("timeline");
const progressBar = document.getElementById("timeline-progress");

// Update timeline as the track plays
audio.addEventListener("timeupdate", () => {
  if (!audio.duration) return;
  const percent = (audio.currentTime / audio.duration) * 100;
  progressBar.style.width = percent + "%";
});

// Click to seek
timeline.addEventListener("click", (e) => {
  const rect = timeline.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const percent = x / rect.width;
  audio.currentTime = percent * audio.duration;
});

// AUTO-PLAY NEXT TRACK
audio.addEventListener("ended", () => {
  playlistIndex++;
  if (playlistIndex < playlist.length) {
    playFromPlaylist();
  } else {
    // optional: reset play/pause icon
    const playPauseBtn = document.getElementById("play-pause");
    if (playPauseBtn) playPauseBtn.textContent = "▶️";
  }
});

// VOLUME LOGIC
const volumeSlider = document.getElementById("volume-slider");

volumeSlider.addEventListener("input", () => {
  audio.volume = volumeSlider.value;
});
