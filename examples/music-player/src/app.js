/**
 * MusicPlayer - 网页音乐播放器核心逻辑
 * 技术栈：Vanilla JS + HTML5 Audio API
 */

// ===== 预置示例曲目（使用公开免版权音频） =====
const DEFAULT_TRACKS = [
    {
        id: 1,
        title: "SoundHelix Song 1",
        artist: "SoundHelix",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
        cover: "https://picsum.photos/seed/music1/300/300",
        duration: 0,
        isLocal: false
    },
    {
        id: 2,
        title: "SoundHelix Song 8",
        artist: "SoundHelix",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
        cover: "https://picsum.photos/seed/music2/300/300",
        duration: 0,
        isLocal: false
    },
    {
        id: 3,
        title: "SoundHelix Song 15",
        artist: "SoundHelix",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-15.mp3",
        cover: "https://picsum.photos/seed/music3/300/300",
        duration: 0,
        isLocal: false
    }
];

// ===== 播放模式 =====
const PlayMode = {
    SEQUENCE: 'sequence',
    LOOP: 'loop',
    SINGLE: 'single',
    RANDOM: 'random'
};

const MODE_ICONS = {
    [PlayMode.SEQUENCE]: '🔁',
    [PlayMode.LOOP]: '🔂',
    [PlayMode.SINGLE]: '🔂', // 实际用不同颜色区分，这里简化
    [PlayMode.RANDOM]: '🔀'
};

const MODE_LABELS = {
    [PlayMode.SEQUENCE]: '顺序播放',
    [PlayMode.LOOP]: '列表循环',
    [PlayMode.SINGLE]: '单曲循环',
    [PlayMode.RANDOM]: '随机播放'
};

// ===== 格式化时间 =====
function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
}

// ===== MusicPlayer 类 =====
class MusicPlayer {
    constructor() {
        this.tracks = [...DEFAULT_TRACKS];
        this.currentIndex = 0;
        this.mode = PlayMode.SEQUENCE;
        this.isPlaying = false;
        this.randomHistory = [];

        // DOM 元素
        this.audio = document.getElementById('audio');
        this.cover = document.getElementById('cover');
        this.coverPlaceholder = document.getElementById('coverPlaceholder');
        this.titleEl = document.getElementById('title');
        this.artistEl = document.getElementById('artist');
        this.progressBar = document.getElementById('progressBar');
        this.currentTimeEl = document.getElementById('currentTime');
        this.durationEl = document.getElementById('duration');
        this.volumeBar = document.getElementById('volumeBar');
        this.playlistEl = document.getElementById('playlist');
        this.trackCountEl = document.getElementById('trackCount');
        this.btnPlay = document.getElementById('btnPlay');
        this.btnPrev = document.getElementById('btnPrev');
        this.btnNext = document.getElementById('btnNext');
        this.btnMode = document.getElementById('btnMode');
        this.btnAdd = document.getElementById('btnAdd');
        this.fileInput = document.getElementById('fileInput');

        this.init();
    }

    init() {
        // 初始化音量
        this.audio.volume = parseFloat(this.volumeBar.value);

        // 绑定事件
        this.bindAudioEvents();
        this.bindDomEvents();

        // 加载第一首（不自动播放）
        if (this.tracks.length > 0) {
            this.loadTrack(0, false);
        }

        this.renderPlaylist();
        this.updateModeButton();
    }

    // ===== 音频事件 =====
    bindAudioEvents() {
        this.audio.addEventListener('loadedmetadata', () => {
            const track = this.tracks[this.currentIndex];
            if (track) {
                track.duration = this.audio.duration;
                this.durationEl.textContent = formatTime(this.audio.duration);
                this.renderPlaylist(); // 更新时长显示
            }
        });

        this.audio.addEventListener('timeupdate', () => {
            this.updateProgress();
        });

        this.audio.addEventListener('ended', () => {
            this.onTrackEnded();
        });

        this.audio.addEventListener('error', () => {
            console.error('音频加载失败:', this.tracks[this.currentIndex]?.src);
            this.showTemporaryMessage('音频加载失败，尝试下一首...');
            setTimeout(() => this.next(), 1500);
        });

        this.audio.addEventListener('play', () => {
            this.isPlaying = true;
            this.updatePlayButton();
            this.cover.classList.add('rotating');
        });

        this.audio.addEventListener('pause', () => {
            this.isPlaying = false;
            this.updatePlayButton();
            this.cover.classList.remove('rotating');
        });
    }

    // ===== DOM 事件 =====
    bindDomEvents() {
        this.btnPlay.addEventListener('click', () => this.toggle());
        this.btnPrev.addEventListener('click', () => this.prev());
        this.btnNext.addEventListener('click', () => this.next());
        this.btnMode.addEventListener('click', () => this.cycleMode());
        this.btnAdd.addEventListener('click', () => this.fileInput.click());

        this.progressBar.addEventListener('input', (e) => {
            const time = (e.target.value / 100) * this.audio.duration;
            this.audio.currentTime = time;
            this.updateProgressUI(time);
        });

        this.volumeBar.addEventListener('input', (e) => {
            this.audio.volume = parseFloat(e.target.value);
        });

        this.fileInput.addEventListener('change', (e) => {
            this.addLocalFiles(e.target.files);
            this.fileInput.value = ''; // 允许重复选择同一文件
        });

        // 键盘控制
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && e.target.tagName !== 'INPUT') {
                e.preventDefault();
                this.toggle();
            }
        });
    }

    // ===== 曲目加载 =====
    loadTrack(index, autoPlay = true) {
        if (index < 0 || index >= this.tracks.length) return;

        this.currentIndex = index;
        const track = this.tracks[index];

        this.audio.src = track.src;
        this.audio.load();

        this.titleEl.textContent = track.title;
        this.artistEl.textContent = track.artist;
        this.cover.src = track.cover || '';

        // 重置进度
        this.progressBar.value = 0;
        this.updateProgressUI(0);
        this.currentTimeEl.textContent = '0:00';
        this.durationEl.textContent = track.duration ? formatTime(track.duration) : '0:00';

        this.renderPlaylist();

        if (autoPlay) {
            this.play();
        }
    }

    // ===== 播放控制 =====
    play() {
        const playPromise = this.audio.play();
        if (playPromise) {
            playPromise.catch(err => {
                console.warn('播放被阻止:', err.message);
            });
        }
    }

    pause() {
        this.audio.pause();
    }

    toggle() {
        if (this.tracks.length === 0) return;
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }

    // ===== 切歌 =====
    prev() {
        if (this.tracks.length === 0) return;

        if (this.mode === PlayMode.RANDOM) {
            this.playRandom();
            return;
        }

        let index = this.currentIndex - 1;
        if (index < 0) {
            index = this.mode === PlayMode.LOOP ? this.tracks.length - 1 : 0;
        }
        this.loadTrack(index);
    }

    next() {
        if (this.tracks.length === 0) return;

        if (this.mode === PlayMode.RANDOM) {
            this.playRandom();
            return;
        }

        let index = this.currentIndex + 1;
        if (index >= this.tracks.length) {
            if (this.mode === PlayMode.LOOP) {
                index = 0;
            } else {
                // 顺序播放到末尾停止
                this.pause();
                this.audio.currentTime = 0;
                this.updateProgress();
                return;
            }
        }
        this.loadTrack(index);
    }

    onTrackEnded() {
        if (this.mode === PlayMode.SINGLE) {
            this.audio.currentTime = 0;
            this.play();
        } else {
            this.next();
        }
    }

    // ===== 随机播放 =====
    playRandom() {
        if (this.tracks.length <= 1) {
            this.loadTrack(0);
            return;
        }
        let nextIndex;
        do {
            nextIndex = Math.floor(Math.random() * this.tracks.length);
        } while (nextIndex === this.currentIndex);
        this.loadTrack(nextIndex);
    }

    // ===== 播放模式 =====
    cycleMode() {
        const modes = [PlayMode.SEQUENCE, PlayMode.LOOP, PlayMode.SINGLE, PlayMode.RANDOM];
        const currentIdx = modes.indexOf(this.mode);
        this.mode = modes[(currentIdx + 1) % modes.length];
        this.updateModeButton();
    }

    updateModeButton() {
        this.btnMode.textContent = MODE_ICONS[this.mode];
        this.btnMode.title = MODE_LABELS[this.mode];
    }

    // ===== 进度更新 =====
    updateProgress() {
        const current = this.audio.currentTime;
        const duration = this.audio.duration;
        if (!isFinite(duration) || duration <= 0) return;

        const percent = (current / duration) * 100;
        this.progressBar.value = percent;
        this.updateProgressUI(current);
    }

    updateProgressUI(currentTime) {
        this.currentTimeEl.textContent = formatTime(currentTime);
        const percent = this.progressBar.value;
        this.progressBar.style.setProperty('--progress', `${percent}%`);
    }

    updatePlayButton() {
        this.btnPlay.querySelector('.play-icon').textContent = this.isPlaying ? '⏸' : '▶';
    }

    // ===== 本地文件 =====
    addLocalFiles(fileList) {
        if (!fileList || fileList.length === 0) return;

        const newTracks = Array.from(fileList).map((file, idx) => ({
            id: Date.now() + idx,
            title: file.name.replace(/\.[^/.]+$/, ''),
            artist: '本地音乐',
            src: URL.createObjectURL(file),
            cover: '',
            duration: 0,
            isLocal: true
        }));

        this.tracks.push(...newTracks);
        this.renderPlaylist();

        // 如果是第一首添加的歌曲，自动加载
        if (this.tracks.length === newTracks.length) {
            this.loadTrack(0, false);
        }

        this.showTemporaryMessage(`已添加 ${newTracks.length} 首本地音乐`);
    }

    showTemporaryMessage(msg) {
        // 简单地在标题位置显示临时提示
        const original = this.artistEl.textContent;
        this.artistEl.textContent = msg;
        this.artistEl.style.color = 'var(--accent)';
        setTimeout(() => {
            this.artistEl.textContent = original;
            this.artistEl.style.color = '';
        }, 2000);
    }

    // ===== 播放列表渲染 =====
    renderPlaylist() {
        this.trackCountEl.textContent = `${this.tracks.length} 首`;

        if (this.tracks.length === 0) {
            this.playlistEl.innerHTML = '<li class="empty-tip">暂无歌曲，点击 ➕ 添加本地音乐</li>';
            return;
        }

        this.playlistEl.innerHTML = this.tracks.map((track, index) => {
            const isActive = index === this.currentIndex;
            const thumb = track.cover || '';
            const durationStr = track.duration ? formatTime(track.duration) : '--:--';

            return `
                <li class="playlist-item ${isActive ? 'active' : ''}" data-index="${index}">
                    <img class="thumb" src="${thumb}" alt="" onerror="this.style.display='none'">
                    <div class="info">
                        <div class="name">${this.escapeHtml(track.title)}</div>
                        <div class="meta">${this.escapeHtml(track.artist)}</div>
                    </div>
                    <span class="duration">${durationStr}</span>
                </li>
            `;
        }).join('');

        // 绑定列表点击
        this.playlistEl.querySelectorAll('.playlist-item').forEach(item => {
            item.addEventListener('click', () => {
                const idx = parseInt(item.dataset.index, 10);
                this.loadTrack(idx);
            });
        });
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// ===== 启动 =====
document.addEventListener('DOMContentLoaded', () => {
    new MusicPlayer();
});
