document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const playlistContainer = document.getElementById('playlist');
    const audio = new Audio();
    audio.preload = 'auto'; // <-- بهبود ۱: به مرورگر بگویید زودتر بارگذاری کند

    // Player UI
    const playerAlbumArt = document.getElementById('player-album-art');
    const playerSongTitle = document.getElementById('player-song-title');
    const playerSongArtist = document.getElementById('player-song-artist');
    const progressBar = document.getElementById('progress-bar');
    const currentTimeEl = document.getElementById('current-time');
    const durationEl = document.getElementById('duration');
    const volumeBar = document.getElementById('volume-bar');

    // Control Buttons
    const playPauseBtn = document.getElementById('play-pause-btn');
    const nextBtn = document.getElementById('next-btn');
    const prevBtn = document.getElementById('prev-btn');

    // --- State ---
    let songs = [];
    let currentSongIndex = 0;
    let isPlaying = false;

    // <-- اصلاح مهم: آدرس URL صحیح برای فایل خام در گیت‌هاب
    const JSON_URL = "https://raw.githubusercontent.com/non7676/musicNow/refs/heads/main/featuredMusic.json";

    // --- Data Fetching ---
    async function fetchSongs() {
        try {
            const response = await fetch(JSON_URL);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            songs = await response.json();
            renderPlaylist();
            loadSong(songs[currentSongIndex]);
        } catch (error) {
            console.error("Could not fetch songs:", error);
            playlistContainer.innerHTML = "<p class='error'>Failed to load music. Please try again later.</p>";
        }
    }

    // --- Playlist Rendering ---
    function renderPlaylist() {
        let playlistHTML = '';
        songs.forEach((song, index) => {
            playlistHTML += `
                <div class="song-item" data-index="${index}">
                    <img src="${song.ImLink}" alt="${song.Title}" class="song-cover">
                    <div class="song-details">
                        <span class="song-title">${song.Title}</span>
                        <span class="song-artist">${song.ArtistName}</span>
                    </div>
                    <a href="${song.Link}" class="download-btn" download="${song.Title}.mp3" onclick="event.stopPropagation();">
                        <i class="fas fa-download"></i>
                    </a>
                </div>
            `;
        });
        playlistContainer.innerHTML = playlistHTML;
        addPlaylistEventListeners();
    }

    // --- Core Audio Logic ---
    function loadSong(song) {
        playerSongTitle.textContent = song.Title;
        playerSongArtist.textContent = song.ArtistName;
        playerAlbumArt.src = song.ImLink;
        audio.src = song.Link;
        updateActiveSongInPlaylist();
    }

    // <-- بهبود ۲: استفاده از async/await برای مدیریت بهتر پخش
    async function playSong() {
        try {
            await audio.play();
            isPlaying = true;
            playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
            updateActiveSongInPlaylist();
        } catch (err) {
            console.error("Error playing song:", err);
            isPlaying = false; // بازگرداندن به حالت متوقف در صورت خطا
            playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
        }
    }

    function pauseSong() {
        isPlaying = false;
        audio.pause();
        playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
    }

    function playNextSong() {
        currentSongIndex = (currentSongIndex + 1) % songs.length;
        loadSong(songs[currentSongIndex]);
        playSong();
    }

    function playPrevSong() {
        currentSongIndex = (currentSongIndex - 1 + songs.length) % songs.length;
        loadSong(songs[currentSongIndex]);
        playSong();
    }

    // --- UI Updates ---
    function updateProgress() {
        if (audio.duration) {
            const progressPercent = (audio.currentTime / audio.duration) * 100;
            progressBar.value = progressPercent;
            currentTimeEl.textContent = formatTime(audio.currentTime);
        }
    }
    
    // این تابع برای اطمینان از نمایش زمان کل آهنگ به محض بارگذاری متادیتا است
    function onCanPlay() {
        durationEl.textContent = formatTime(audio.duration);
    }

    function setProgress(e) {
        // این بخش را می‌توان با event listener نوع input ساده‌تر کرد
    }

    function setVolume() {
        audio.volume = volumeBar.value / 100;
    }

    function formatTime(seconds) {
        if (isNaN(seconds)) return "0:00";
        const minutes = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
    }

    function updateActiveSongInPlaylist() {
        document.querySelectorAll('.song-item').forEach(item => {
            item.classList.remove('playing');
        });
        const currentSongItem = document.querySelector(`.song-item[data-index="${currentSongIndex}"]`);
        if (currentSongItem) {
            currentSongItem.classList.add('playing');
        }
    }


    // --- Event Listeners ---
    function addPlaylistEventListeners() {
        const songItems = document.querySelectorAll('.song-item');
        songItems.forEach(item => {
            item.addEventListener('click', () => {
                const newIndex = parseInt(item.dataset.index);
                if (newIndex !== currentSongIndex) {
                    currentSongIndex = newIndex;
                    loadSong(songs[currentSongIndex]);
                }
                playSong();
            });
        });
    }

    playPauseBtn.addEventListener('click', () => {
        if (isPlaying) {
            pauseSong();
        } else {
            playSong();
        }
    });

    nextBtn.addEventListener('click', playNextSong);
    prevBtn.addEventListener('click', playPrevSong);

    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('canplay', onCanPlay); // استفاده از canplay برای تنظیم اولیه زمان
    audio.addEventListener('ended', playNextSong);

    progressBar.addEventListener('input', () => {
        const duration = audio.duration;
        if (duration) {
            audio.currentTime = (progressBar.value / 100) * duration;
        }
    });

    volumeBar.addEventListener('input', setVolume);

    // --- Initialisation ---
    fetchSongs();
});
