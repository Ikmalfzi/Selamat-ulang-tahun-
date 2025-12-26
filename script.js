// --- KONFIGURASI DATA ---
const spotifyList = [
    { title: "Lagu Kita ❤️", link: "https://open.spotify.com/embed/artist/6AjW1aE0OlIoRGdnwbHgP2?si=QY4GaarRQcGbOdoXl2h4Nw" }, // Ganti Link
    { title: "Playlist Galau ☕", link: "https://open.spotify.com/embed/artist/51kyrUsAVqUBcoDEMFkX12?si=nEiMt23ASfyGlCd85hr_9w" } // Ganti Link
];

const photos = [
    { src: "Foto1.png", caption: "Kenangan Pertama" },
    { src: "Foto2.png", caption: "Jalan-jalan" },
    { src: "Foto3.png", caption: "Senyum Kamu Manis!" }
];

// Surat untuk fitur Typing Effect
const letterText = `Hai Sayang! ❤️\n\nSelamat ulang tahun ya!\n\nMeskipun tidak ada lilin di atas kue tart yang dinyalakan, jangan padamkan nyala doa di hari kelahiran.\n\nJangan padamkan harapan dari doa-doa yang sempat dipanjatkan.\n\nSemoga di umur yang baru ini kamu makin dewasa, makin cantik/ganteng, dan makin sayang sama aku hihi.\n\nI Love You 3000! ❤️`;

// --- SOUND EFFECT ENGINE (Tanpa File MP3) ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playTone(freq = 440, type = 'square', duration = 0.1) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.05, audioCtx.currentTime); // Volume kecil biar gak kaget
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
}

function sfxSelect() { playTone(660, 'sine', 0.1); } // Bunyi Navigasi
function sfxConfirm() { playTone(880, 'square', 0.15); } // Bunyi Pilih (Tombol A)
function sfxBack() { playTone(330, 'square', 0.15); } // Bunyi Kembali (Tombol B)

// --- SYSTEM VARIABLES ---
let state = "BOOT"; // Start dari BOOT screen
let menuIdx = 0;
let photoIdx = 0;
let musicIdx = 0;
let gameInterval; 

// --- DOM ELEMENTS ---
const menuScreen = document.getElementById('menu-screen');
const appScreen = document.getElementById('app-screen');
const menuItems = document.querySelectorAll('.menu-item');

// --- BOOT SEQUENCE ---
window.onload = function() {
    playTone(1200, 'sine', 0.1); // Sound effect pas start
    setTimeout(() => {
        playTone(2000, 'square', 0.5); // Sound effect "Ting!"
        document.getElementById('boot-screen').style.display = 'none';
        menuScreen.classList.remove('hidden');
        state = "MENU";
    }, 2500); // Waktu loading 2.5 detik
};

// --- INPUT CONTROLLER ---
function input(key) {
    if (state === "BOOT") return; // Gabisa dipencet pas loading
    if (navigator.vibrate) navigator.vibrate(10); // Getar HP

    // Mainkan SFX sesuai tombol
    if (key === "A") sfxConfirm();
    else if (key === "B") sfxBack();
    else sfxSelect();

    if (state === "MENU") handleMenu(key);
    else if (state === "LETTER") handleLetter(key);
    else if (state === "GALLERY") handleGallery(key);
    else if (state === "MUSIC") handleMusic(key);
    else if (state === "GAME") handleGame(key);
}

// --- MENU LOGIC ---
function handleMenu(key) {
    if (key === "DOWN") { menuIdx = (menuIdx + 1) % 4; updateMenuUI(); }
    if (key === "UP") { menuIdx = (menuIdx - 1 + 4) % 4; updateMenuUI(); }
    if (key === "A") openApp(menuIdx);
}

function updateMenuUI() {
    menuItems.forEach((item, index) => {
        if (index === menuIdx) {
            item.classList.add('selected');
            item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else {
            item.classList.remove('selected');
        }
    });
}

function openApp(index) {
    menuScreen.classList.add('hidden');
    appScreen.classList.remove('hidden');
    appScreen.classList.remove('gallery-mode');
    appScreen.scrollTop = 0;

    if (index === 0) loadLetter();
    if (index === 1) loadGallery();
    if (index === 2) loadMusic();
    if (index === 3) initGame();
}

function backToMenu() {
    if (state === "GAME") clearInterval(gameInterval);
    state = "MENU";
    appScreen.innerHTML = "";
    appScreen.classList.add('hidden');
    menuScreen.classList.remove('hidden');
}

// --- 1. SURAT (Typing Effect + Scroll) ---
function loadLetter() {
    state = "LETTER";
    appScreen.innerHTML = `<div class="scroll-text"><span id="typing-content"></span><span class="cursor"></span></div>`;
    typeWriter(letterText, "typing-content");
}

function typeWriter(text, elementId, i = 0) {
    if (state !== "LETTER") return; // Stop kalau keluar menu
    if (i < text.length) {
        document.getElementById(elementId).textContent += text.charAt(i);
        // Otomatis scroll ke bawah pas ngetik
        document.getElementById('app-screen').scrollTop = document.getElementById('app-screen').scrollHeight;
        setTimeout(() => typeWriter(text, elementId, i + 1), 40); // Kecepatan ngetik
    } else {
        document.querySelector('.cursor').style.display = 'none'; // Hilangkan kursor pas selesai
    }
}

function handleLetter(key) {
    const screen = document.getElementById('app-screen');
    if (key === "DOWN") screen.scrollBy({ top: 50, behavior: 'smooth' });
    if (key === "UP") screen.scrollBy({ top: -50, behavior: 'smooth' });
    if (key === "B") backToMenu();
}

// --- 2. GALERI ---
function loadGallery() {
    state = "GALLERY";
    photoIdx = 0;
    appScreen.classList.add('gallery-mode');
    renderPhoto();
}

function renderPhoto() {
    const p = photos[photoIdx];
    appScreen.innerHTML = `
        <img src="${p.src}" class="gallery-full-img">
        <div class="gallery-caption-overlay">${p.caption} <br> <small style="font-size:10px">(Kiri/Kanan)</small></div>
    `;
}

function handleGallery(key) {
    if (key === "RIGHT") { photoIdx = (photoIdx + 1) % photos.length; renderPhoto(); }
    if (key === "LEFT") { photoIdx = (photoIdx - 1 + photos.length) % photos.length; renderPhoto(); }
    if (key === "B") backToMenu();
}

// --- 3. MUSIK (Tampilan Besar 152px) ---
function loadMusic() {
    state = "MUSIC";
    renderMusicUI();
}

function renderMusicUI() {
    const song = spotifyList[musicIdx];
    appScreen.innerHTML = `
        <div class="music-container" style="padding: 10px; height: 100%; display: flex; flex-direction: column; justify-content: center;">
            <h3 style="font-size:12px; margin-bottom:10px; color:#555; text-align:center;">${song.title}</h3>
            
            <iframe style="border-radius:12px" 
                src="${song.link}" 
                width="100%" 
                height="152" 
                frameBorder="0" 
                allowfullscreen="" 
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" 
                loading="lazy">
            </iframe>

            <p style="font-size:9px; margin-top:10px; color:#aaa; text-align:center;">
                (Ganti Lagu: Atas/Bawah/Kiri/Kanan)
            </p>
        </div>
    `;
}

function handleMusic(key) {
    if (key === "RIGHT" || key === "UP") { 
        musicIdx = (musicIdx + 1) % spotifyList.length; 
        renderMusicUI(); 
    }
    if (key === "LEFT" || key === "DOWN") { 
        musicIdx = (musicIdx - 1 + spotifyList.length) % spotifyList.length; 
        renderMusicUI(); 
    }
    if (key === "B") backToMenu();
}

// --- 4. GAME TETRIS (Logic Tetap) ---
let board, score, currentPiece;
const ROWS = 15, COLS = 10;
const COLORS = [null, '#ff6b81', '#ffa502', '#2ed573', '#1e90ff', '#a55eea', '#ff4757', '#5352ed'];

function initGame() {
    state = "GAME";
    score = 0;
    board = Array.from({length: ROWS}, () => Array(COLS).fill(0));
    appScreen.innerHTML = `
        <div style="position:relative; width:100%; height:100%; background:#2f3542; display:flex; justify-content:center; align-items:center;">
            <canvas id="tetris" width="150" height="225" style="background:#000; display:block;"></canvas>
            <div style="position:absolute; top:5px; left:10px; color:white; font-size:10px;">Score: <span id="score">0</span></div>
        </div>
    `;
    currentPiece = newPiece();
    if (gameInterval) clearInterval(gameInterval);
    gameInterval = setInterval(gameLoop, 800);
    drawGame();
}

function newPiece() {
    const pieces = 'ILJOTSZ';
    const type = pieces[Math.floor(Math.random() * pieces.length)];
    let shape = [[1,1,1,1]]; 
    if(type==='L') shape=[[0,0,1],[1,1,1]];
    else if(type==='J') shape=[[1,0,0],[1,1,1]];
    else if(type==='O') shape=[[1,1],[1,1]];
    else if(type==='Z') shape=[[1,1,0],[0,1,1]];
    else if(type==='S') shape=[[0,1,1],[1,1,0]];
    else if(type==='T') shape=[[0,1,0],[1,1,1]];
    const color = Math.floor(Math.random() * 7) + 1;
    return { shape, color, x: Math.floor(COLS/2) - Math.floor(shape[0].length/2), y: 0 };
}

function drawGame() {
    const canvas = document.getElementById('tetris');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    const BLOCK_SIZE = canvas.width / COLS;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    board.forEach((row, y) => {
        row.forEach((val, x) => {
            if (val > 0) {
                ctx.fillStyle = COLORS[val];
                ctx.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE-1, BLOCK_SIZE-1);
            }
        });
    });

    if(currentPiece) {
        ctx.fillStyle = COLORS[currentPiece.color];
        currentPiece.shape.forEach((row, y) => {
            row.forEach((val, x) => {
                if (val) ctx.fillRect((currentPiece.x + x) * BLOCK_SIZE, (currentPiece.y + y) * BLOCK_SIZE, BLOCK_SIZE-1, BLOCK_SIZE-1);
            });
        });
    }
}

function gameLoop() {
    currentPiece.y++;
    if (collision()) {
        currentPiece.y--;
        merge();
        clearLines();
        currentPiece = newPiece();
        if (collision()) {
            clearInterval(gameInterval);
            appScreen.innerHTML = `
                <div style="height:100%; display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center; padding:20px; color:#333;">
                    <h3 style="color:#ff6b81;">GAME OVER</h3>
                    <p style="font-size:12px;">Skor: ${score}</p>
                    <p style="font-size:11px; margin-top:10px;">Walaupun kalah, kamu tetep menang di hati aku <3</p>
                    <p style="font-size:10px; margin-top:15px; color:#888;">Tekan A (Main Lagi) / B (Keluar)</p>
                </div>
            `;
            state = "GAMEOVER";
        }
    }
    drawGame();
}

function collision() {
    for(let y = 0; y < currentPiece.shape.length; y++) {
        for(let x = 0; x < currentPiece.shape[y].length; x++) {
            if(currentPiece.shape[y][x] !== 0) {
                let boardY = y + currentPiece.y;
                let boardX = x + currentPiece.x;
                if(boardY >= ROWS || boardX < 0 || boardX >= COLS || board[boardY][boardX] !== 0) return true;
            }
        }
    }
    return false;
}

function merge() {
    currentPiece.shape.forEach((row, y) => {
        row.forEach((val, x) => {
            if (val) board[y + currentPiece.y][x + currentPiece.x] = currentPiece.color;
        });
    });
}

function clearLines() {
    for(let y = ROWS - 1; y >= 0; y--) {
        if(board[y].every(val => val !== 0)) {
            board.splice(y, 1);
            board.unshift(Array(COLS).fill(0));
            score += 100;
            document.getElementById('score').innerText = score;
            y++;
        }
    }
}

function handleGame(key) {
    if (key === "LEFT") { currentPiece.x--; if(collision()) currentPiece.x++; }
    if (key === "RIGHT") { currentPiece.x++; if(collision()) currentPiece.x--; }
    if (key === "DOWN") { currentPiece.y++; if(collision()) { currentPiece.y--; merge(); clearLines(); currentPiece = newPiece(); } }
    if (key === "A") { 
        const prev = currentPiece.shape;
        currentPiece.shape = currentPiece.shape[0].map((_, i) => currentPiece.shape.map(row => row[i]).reverse());
        if (collision()) currentPiece.shape = prev;
    }
    if (key === "B") backToMenu();
    drawGame();
}

// Override Input untuk GameOver agar tombol fisik jalan
const originalInput = input;
input = function(key) {
    if(state === "GAMEOVER") {
        if(key === "A") initGame();
        if(key === "B") backToMenu();
        return;
    }
    originalInput(key);
}