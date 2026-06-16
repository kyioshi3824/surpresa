// CONFIGURAÇÕES DE PROGRESSO E DESTRANCAMENTO DE APLICATIVOS
let appUnlockProgress = {
    spotify: true,
    instagram: false,
    whatsapp: false,
    tiktok: false
};

// Estados dos Players e Timers
let isPlayingSpotify = false;
let spotifyProgressTimer = null;
let spotifyCurrentDuration = 0;
const spotifyTotalDuration = 30; // 30 segundos fictícios de demonstração

let currentWrappedSlide = 1;

let currentStoryId = 1;
let storyProgressTimer = null;
let storyProgressVal = 0;

let currentInstaSlide = 1;

let currentWaChoiceState = 0;
let isPlayingWaAudio = false;
let waAudioTimer = null;
let waAudioDurationVal = 0;

let currentTiktokSlide = 1;
const totalTiktokSlides = 3;

// Inicializador de Eventos e Relógios Virtuais
window.addEventListener('DOMContentLoaded', () => {
    updateVirtualClocks();
    setInterval(updateVirtualClocks, 60000);

    // Ocultar home indicator inicial na tela de bloqueio
    document.getElementById('homeIndicator').style.display = 'none';

    refreshLockIcons();
    initSpotifyWaveform();
});

// Controladores de Horário Fictício do Celular Virtual
function updateVirtualClocks() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const timeStr = `${hours}:${minutes}`;
    
    document.getElementById('virtualClock').innerText = timeStr;
    document.getElementById('lockClock').innerText = timeStr;

    const options = { weekday: 'long', day: 'numeric', month: 'long' };
    const dateStr = now.toLocaleDateString('pt-BR', options);
    document.getElementById('lockDate').innerText = dateStr;

    // Calcular minutos ouvidos desde uma data especial (Ex: 1 ano de namoro)
    const startDate = new Date(now.getFullYear() - 1, 5, 12); 
    const diffMs = now - startDate;
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    document.getElementById('wrappedMinutes').innerText = diffMinutes.toLocaleString() + " min";
}

// Mecânica de Destrancar Celular Virtual
function unlockPhone() {
    playSynthBeep(220, 'sine', 0.15);
    setTimeout(() => playSynthBeep(440, 'sine', 0.2), 150);

    document.getElementById('lockscreen').classList.add('translate-y-[-100%]', 'opacity-0');
    setTimeout(() => {
        document.getElementById('lockscreen').style.display = 'none';
        document.getElementById('homescreen').classList.remove('hidden');
        document.getElementById('homescreen').classList.add('flex');
        document.getElementById('homeIndicator').style.display = 'block';
        
        showDynamicNotification("Acesse o Spotify! 🎵", 4000);
    }, 400);
}

// Retornar ao Hub (Home Screen)
function goHome() {
    pauseAllMeds();

    const apps = ['app-spotify-view', 'app-instagram-view', 'app-whatsapp-view', 'app-tiktok-view'];
    apps.forEach(app => {
        document.getElementById(app).classList.add('hidden');
    });

    document.getElementById('homescreen').classList.remove('hidden');
    document.getElementById('homescreen').classList.add('flex');
}

function pauseAllMeds() {
    if (isPlayingSpotify) togglePlaySpotify();
    if (isPlayingWaAudio) togglePlayAudioMessage();
    clearInterval(storyProgressTimer);
    document.getElementById('storyModal').style.display = 'none';
}

// Dica de desbloqueio inicial (Notificação clicada)
function showFirstAppTip() {
    showDynamicNotification("Clique no botão rosa 'Entrar' para destrancar! 🔓", 4000);
}

// Notificações em PopUp In-App e Ilha Dinâmica
function showDynamicNotification(text, duration = 3000) {
    const island = document.getElementById('dynamicIsland');
    const islandText = document.getElementById('dynamicText');
    
    islandText.innerText = text;
    island.classList.add('expanded');
    
    setTimeout(() => {
        island.classList.remove('expanded');
        islandText.innerText = "Amor Virtual 💖";
    }, duration);
}

function showAppNotification(type, message) {
    const popup = document.getElementById('popupNotification');
    const title = document.getElementById('notifTitle');
    const text = document.getElementById('notifText');
    const icon = document.getElementById('notifIcon');

    if (type === 'spotify') { icon.innerText = "🎵"; title.innerText = "Spotify"; }
    else if (type === 'instagram') { icon.innerText = "📸"; title.innerText = "Instagram"; }
    else if (type === 'whatsapp') { icon.innerText = "💬"; title.innerText = "WhatsApp"; }
    else if (type === 'tiktok') { icon.innerText = "🎵"; title.innerText = "TikTok"; }

    text.innerText = message;
    popup.classList.remove('translate-y-[-150%]', 'opacity-0', 'pointer-events-none');

    playSynthBeep(650, 'triangle', 0.25);

    setTimeout(() => {
        popup.classList.add('translate-y-[-150%]', 'opacity-0', 'pointer-events-none');
    }, 4000);
}

// Sintetizador de Efeitos Sonoros do Navegador (Sem Arquivos Externos)
function playSynthBeep(frequency, type, duration) {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        oscillator.type = type;
        oscillator.frequency.value = frequency;
        gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        oscillator.start();
        oscillator.stop(audioCtx.currentTime + duration);
    } catch (e) {
        // Ignora caso haja bloqueio de mídia do navegador
    }
}

// Gerenciamento dos Cadeados dos Apps
function refreshLockIcons() {
    if (appUnlockProgress.instagram) document.getElementById('lock-instagram').style.display = 'none';
    if (appUnlockProgress.whatsapp) document.getElementById('lock-whatsapp').style.display = 'none';
    if (appUnlockProgress.tiktok) document.getElementById('lock-tiktok').style.display = 'none';
}

function openApp(appName) {
    if (!appUnlockProgress[appName]) {
        showDynamicNotification("🔒 Complete a etapa anterior!", 3000);
        playSynthBeep(150, 'sawtooth', 0.2);
        return;
    }

    document.getElementById('homescreen').classList.add('hidden');
    const targetApp = document.getElementById(`app-${appName}-view`);
    targetApp.classList.remove('hidden');
    targetApp.classList.add('flex');

    if (appName === 'spotify') showDynamicNotification("Dê play para curtir 🎧", 4000);
}

function unlockNextApp(appName) {
    appUnlockProgress[appName] = true;
    refreshLockIcons();
    goHome();
    showAppNotification(appName, `Você desbloqueou uma nova surpresa! Acesse o ${appName.toUpperCase()} agora.`);
}

// ====================================
// SPOTIFY LÓGICA E LETRAS SINCRO
// ====================================
function toggleLikeSpotify(btn) {
    btn.classList.toggle('text-[#1DB954]');
    btn.classList.toggle('text-white');
    playSynthBeep(520, 'sine', 0.15);
}

function togglePlaySpotify() {
    const playBtn = document.getElementById('spotifyPlayBtn');
    isPlayingSpotify = !isPlayingSpotify;

    if (isPlayingSpotify) {
        playBtn.innerHTML = `<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>`;
        playSynthBeep(440, 'sine', 0.2);
        
        spotifyProgressTimer = setInterval(() => {
            spotifyCurrentDuration++;
            if (spotifyCurrentDuration > spotifyTotalDuration) {
                spotifyCurrentDuration = 0;
                togglePlaySpotify();
            }
            
            const percent = (spotifyCurrentDuration / spotifyTotalDuration) * 100;
            document.getElementById('spotifyProgressBar').style.width = `${percent}%`;

            const min = Math.floor(spotifyCurrentDuration / 60);
            const sec = String(spotifyCurrentDuration % 60).padStart(2, '0');
            document.getElementById('spotifyCurrentTime').innerText = `${min}:${sec}`;

            updateLyricsScrolling(spotifyCurrentDuration);
        }, 1000);
    } else {
        playBtn.innerHTML = `<path d="M8 5v14l11-7z"/>`;
        clearInterval(spotifyProgressTimer);
    }
}

function seekAudio(event) {
    const bar = document.getElementById('spotifyProgressBarOuter');
    const clickX = event.clientX - bar.getBoundingClientRect().left;
    const width = bar.clientWidth;
    const pct = clickX / width;
    spotifyCurrentDuration = Math.floor(pct * spotifyTotalDuration);
    
    document.getElementById('spotifyProgressBar').style.width = `${pct * 100}%`;
    updateLyricsScrolling(spotifyCurrentDuration);
}

// Controle de mudança de música no Spotify
function changeSong(dir) {
    playSynthBeep(300 + (dir * 50), 'sine', 0.15);
    showDynamicNotification(dir > 0 ? "Próxima música tocando... 🎵" : "Música anterior... 🎵");
    spotifyCurrentDuration = 0;
    document.getElementById('spotifyProgressBar').style.width = '0%';
    document.getElementById('spotifyCurrentTime').innerText = "0:00";
}

function updateLyricsScrolling(sec) {
    const lines = document.querySelectorAll('.lyric-line');
    lines.forEach((line) => {
        const lineTime = parseInt(line.getAttribute('data-time'));
        if (sec >= lineTime) {
            lines.forEach(l => {
                l.classList.remove('text-[#1DB954]', 'text-lg');
                l.classList.add('text-gray-500');
            });
            line.classList.remove('text-gray-500');
            line.classList.add('text-[#1DB954]', 'text-lg');
            
            const container = document.getElementById('spotifyLyricsContainer');
            container.scrollTo({
                top: line.offsetTop - container.offsetTop - 30,
                behavior: 'smooth'
            });
        }
    });
}

function initSpotifyWaveform() {
    const canvas = document.getElementById('spotifyWaveform');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.parentNode.clientWidth;
    canvas.height = 32;

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#1DB954';

        const active = isPlayingSpotify;
        const barsCount = 30;
        const barWidth = 4;
        const gap = 2;
        const startX = (canvas.width - (barsCount * (barWidth + gap))) / 2;

        for (let i = 0; i < barsCount; i++) {
            const factor = active ? Math.sin((Date.now() / 200) + i) * 10 + 12 : 2;
            const height = active ? Math.abs(factor) + 4 : 4;
            const x = startX + i * (barWidth + gap);
            const y = (canvas.height - height) / 2;
            ctx.fillRect(x, y, barWidth, height);
        }
        requestAnimationFrame(draw);
    }
    draw();
}

function openWrappedModal() {
    document.getElementById('wrappedModal').classList.remove('hidden');
    document.getElementById('wrappedModal').classList.add('flex');
    currentWrappedSlide = 1;
    showWrappedSlide(1);
}

// ====================================
// WRAPPED CONTROLES
// ====================================
function closeWrappedModal() {
    document.getElementById('wrappedModal').style.display = 'none';
}

function showWrappedSlide(id) {
    for (let i = 1; i <= 3; i++) {
        document.getElementById(`wrappedSlide-${i}`).style.display = (i === id) ? 'block' : 'none';
        document.getElementById(`dot-${i}`).classList.toggle('bg-white', i === id);
        document.getElementById(`dot-${i}`).classList.toggle('bg-white/30', i !== id);
    }
    
    const nextBtn = document.getElementById('wrappedNextBtn');
    if (id === 3) {
        nextBtn.innerText = "Desbloquear Instagram! 🔓";
        nextBtn.onclick = () => {
            closeWrappedModal();
            unlockNextApp('instagram');
        }
    } else {
        nextBtn.innerText = "Próximo Fato ➔";
        nextBtn.onclick = nextWrappedSlide;
    }
}

function nextWrappedSlide() {
    currentWrappedSlide++;
    if (currentWrappedSlide <= 3) {
        showWrappedSlide(currentWrappedSlide);
        playSynthBeep(440 + (currentWrappedSlide * 100), 'sine', 0.15);
    }
}

// ====================================
// INSTAGRAM STORIES & CARROSSEL
// ====================================
function triggerInstaLike(event) {
    const overlay = document.getElementById('heartAnimationOverlay');
    overlay.classList.add('heart-overlay', 'opacity-100');
    
    setTimeout(() => {
        overlay.classList.remove('heart-overlay', 'opacity-100');
    }, 800);

    const heart = document.getElementById('heartSvg');
    heart.setAttribute('fill', 'currentColor');
    heart.classList.add('text-red-500');
    playSynthBeep(650, 'sine', 0.2);
}

function toggleInstaLikeBtn() {
    const heart = document.getElementById('heartSvg');
    if (heart.getAttribute('fill') === 'currentColor') {
        heart.setAttribute('fill', 'none');
        heart.classList.remove('text-red-500');
    } else {
        heart.setAttribute('fill', 'currentColor');
        heart.classList.add('text-red-500');
        playSynthBeep(600, 'sine', 0.15);
    }
}

function showInstaSlide(id) {
    for (let i = 1; i <= 3; i++) {
        const slide = document.getElementById(`instaSlide-${i}`);
        slide.classList.toggle('translate-x-0', i === id);
        slide.classList.toggle('translate-x-full', i > id);
        slide.classList.toggle('-translate-x-full', i < id);

        document.getElementById(`instaDot-${i}`).classList.toggle('bg-white', i === id);
        document.getElementById(`instaDot-${i}`).classList.toggle('bg-white/30', i !== id);
    }
}

function nextInstaSlide() {
    if (currentInstaSlide < 3) {
        currentInstaSlide++;
        showInstaSlide(currentInstaSlide);
        playSynthBeep(400 + (currentInstaSlide * 50), 'sine', 0.1);
    }
}

function prevInstaSlide() {
    if (currentInstaSlide > 1) {
        currentInstaSlide--;
        showInstaSlide(currentInstaSlide);
        playSynthBeep(400 - (currentInstaSlide * 50), 'sine', 0.1);
    }
}

const storyData = {
    1: {
        img: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=600",
        text: "Onde o nosso destino começou a ser escrito de verdade. O melhor abraço! 🌍💞"
    },
    2: {
        img: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&q=80&w=600",
        text: "Eu amo quando a gente se perde em risos por causa de piadas completamente sem graça. 😂💑"
    },
    3: {
        img: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=600",
        text: "Cada lugar novo que visitamos fica marcado para sempre com a nossa alegria! 🎒✈️"
    }
};

function openStory(id) {
    pauseAllMeds();
    currentStoryId = id;
    document.getElementById('storyModal').style.display = 'flex';
    loadStory(id);
}

function closeStory() {
    document.getElementById('storyModal').style.display = 'none';
    clearInterval(storyProgressTimer);
}

function loadStory(id) {
    const data = storyData[id];
    document.getElementById('storyImage').style.backgroundImage = `url('${data.img}')`;
    document.getElementById('storyText').innerText = data.text;

    storyProgressVal = 0;
    const progBar = document.getElementById('storyProg');
    progBar.style.width = '0%';
    
    clearInterval(storyProgressTimer);
    storyProgressTimer = setInterval(() => {
        storyProgressVal += 2.5;
        progBar.style.width = `${storyProgressVal}%`;
        
        if (storyProgressVal >= 100) {
            clearInterval(storyProgressTimer);
            nextStory();
        }
    }, 100);
}

function nextStory() {
    currentStoryId++;
    if (currentStoryId <= 3) {
        loadStory(currentStoryId);
        playSynthBeep(550, 'sine', 0.1);
    } else {
        closeStory();
        showDynamicNotification("Fase Stories Visto! ✨", 4000);
    }
}

function openInstaComments() {
    document.getElementById('instaCommentsModal').classList.remove('hidden');
    document.getElementById('instaCommentsModal').classList.add('flex');
}

function closeInstaComments() {
    document.getElementById('instaCommentsModal').style.display = 'none';
}

function addNewComment() {
    const input = document.getElementById('newCommentInput');
    const text = input.value.trim();
    if (!text) return;

    const box = document.getElementById('commentsBox');
    const commentDiv = document.createElement('div');
    commentDiv.className = 'flex space-x-2 mt-2 border-l-2 border-pink-500 pl-2';
    commentDiv.innerHTML = `<span class="font-bold text-pink-300">Sua Resposta:</span><p class="text-white">${text}</p>`;
    box.appendChild(commentDiv);
    
    box.scrollTop = box.scrollHeight;
    input.value = "";

    playSynthBeep(400, 'sine', 0.15);

    setTimeout(() => {
        const autoDiv = document.createElement('div');
        autoDiv.className = 'flex space-x-2 mt-2 text-pink-400 font-bold';
        autoDiv.innerHTML = `<span>nosso_universo:</span><p class="text-pink-200">Eu também te amo infinitamente! Obrigado por ser a melhor namorada do universo! ❤️</p>`;
        box.appendChild(autoDiv);
        box.scrollTop = box.scrollHeight;
        
        playSynthBeep(600, 'triangle', 0.2);
    }, 1200);
}

// ====================================
// WHATSAPP INTERAÇÕES E SIMULAÇÃO
// ====================================
function sendWaResponse(choiceId) {
    const chat = document.getElementById('whatsappChatWindow');
    const choicesBox = document.getElementById('waChoicesBox');
    
    let respText = "";
    if (choiceId === 1) respText = "Ah que lindo! Eu também te amo infinitamente! 🥰";
    if (choiceId === 2) respText = "Você me faz chorar de amor! Como fez isso? ❤️";

    const herBubble = document.createElement('div');
    herBubble.className = 'bg-[#005c4b] text-white text-xs p-2.5 rounded-lg max-w-[80%] self-end rounded-tr-none shadow-md';
    herBubble.innerHTML = `<p>${respText}</p><span class="text-[9px] text-white/50 block text-right mt-1">Agora mesmo ✔✔</span>`;
    chat.appendChild(herBubble);
    chat.scrollTop = chat.scrollHeight;

    playSynthBeep(350, 'sine', 0.1);

    choicesBox.innerHTML = ``;
    document.getElementById('waInteractiveArea').style.display = 'none';
    document.getElementById('waStatus').innerText = "Digitando...";
    
    setTimeout(() => {
        document.getElementById('waStatus').innerText = "Online";
        const p3Bubble = document.getElementById('waPart3Bubble');
        p3Bubble.classList.remove('hidden');
        p3Bubble.classList.add('flex');
        chat.scrollTop = chat.scrollHeight;
        
        playSynthBeep(580, 'triangle', 0.2);

        setTimeout(() => {
            document.getElementById('waStatus').innerText = "Gravando áudio...";
            
            setTimeout(() => {
                document.getElementById('waStatus').innerText = "Online";
                const audioBubble = document.getElementById('waAudioBubble');
                audioBubble.classList.remove('hidden');
                audioBubble.classList.add('flex');
                chat.scrollTop = chat.scrollHeight;
                
                playSynthBeep(600, 'triangle', 0.25);
                document.getElementById('waUnlockBtn').classList.remove('hidden');
            }, 3000);
        }, 2000);
    }, 2500);
}

function togglePlayAudioMessage() {
    const playIcon = document.getElementById('waAudioPlayIcon');
    isPlayingWaAudio = !isPlayingWaAudio;

    if (isPlayingWaAudio) {
        playIcon.innerText = "⏸";
        playSynthBeep(480, 'sine', 0.15);

        waAudioDurationVal = 0;
        waAudioTimer = setInterval(() => {
            waAudioDurationVal += 5;
            document.getElementById('waAudioProgress').style.width = `${waAudioDurationVal}%`;
            
            const curSec = Math.floor(waAudioDurationVal / 10);
            document.getElementById('waAudioTime').innerText = `0:${String(curSec).padStart(2, '0')}`;

            if (waAudioDurationVal % 15 === 0) {
                playSynthBeep(260, 'sine', 0.25);
            }

            if (waAudioDurationVal >= 100) {
                clearInterval(waAudioTimer);
                isPlayingWaAudio = false;
                playIcon.innerText = "▶";
                document.getElementById('waAudioProgress').style.width = '100%';
                document.getElementById('waAudioBlueTicks').classList.add('text-[#34b7f1]');
            }
        }, 400);
    } else {
        playIcon.innerText = "▶";
        clearInterval(waAudioTimer);
    }
}

// ====================================
// TIKTOK VIDEO SLIDER E PRESENTE
// ====================================
function changeTiktokSlide(dir) {
    playSynthBeep(250 + (dir * 50), 'sine', 0.1);

    let nextSlide = currentTiktokSlide + dir;
    if (nextSlide >= 1 && nextSlide <= totalTiktokSlides) {
        document.getElementById(`tiktokSlide-${currentTiktokSlide}`).classList.add('opacity-0', 'pointer-events-none');
        document.getElementById(`tiktokSlide-${currentTiktokSlide}`).classList.remove('active-slide');

        currentTiktokSlide = nextSlide;

        document.getElementById(`tiktokSlide-${currentTiktokSlide}`).classList.remove('opacity-0', 'pointer-events-none');
        document.getElementById(`tiktokSlide-${currentTiktokSlide}`).classList.add('active-slide');
    }
}

function toggleTiktokLike(element) {
    const heart = document.getElementById('ttHeart');
    if (heart.innerText === "🤍") {
        heart.innerText = "❤️";
        heart.classList.add('scale-125', 'text-red-500');
        playSynthBeep(650, 'sine', 0.2);
    } else {
        heart.innerText = "🤍";
        heart.classList.remove('scale-125', 'text-red-500');
    }
}

function revealUltimateGift() {
    playSynthBeep(440, 'sine', 0.25);
    setTimeout(() => playSynthBeep(554, 'sine', 0.25), 150);
    setTimeout(() => playSynthBeep(659, 'sine', 0.25), 300);
    setTimeout(() => playSynthBeep(880, 'sine', 0.5), 450);

    document.getElementById('giftModal').classList.remove('hidden');
    document.getElementById('giftModal').classList.add('flex');
}

function closeGiftModal() {
    document.getElementById('giftModal').style.display = 'none';
}

// =======================================================
// EXPORTAÇÃO DE FUNÇÕES PARA O ESCOPO GLOBAL (Binds do Window)
// =======================================================
window.unlockPhone = unlockPhone;
window.goHome = goHome;
window.openApp = openApp;
window.unlockNextApp = unlockNextApp;
window.toggleLikeSpotify = toggleLikeSpotify;
window.togglePlaySpotify = togglePlaySpotify;
window.seekAudio = seekAudio;
window.changeSong = changeSong;
window.openWrappedModal = openWrappedModal;
window.closeWrappedModal = closeWrappedModal;
window.nextWrappedSlide = nextWrappedSlide;
window.triggerInstaLike = triggerInstaLike;
window.toggleInstaLikeBtn = toggleInstaLikeBtn;
window.prevInstaSlide = prevInstaSlide;
window.nextInstaSlide = nextInstaSlide;
window.openStory = openStory;
window.closeStory = closeStory;
window.nextStory = nextStory;
window.openInstaComments = openInstaComments;
window.closeInstaComments = closeInstaComments;
window.addNewComment = addNewComment;
window.sendWaResponse = sendWaResponse;
window.togglePlayAudioMessage = togglePlayAudioMessage;
window.changeTiktokSlide = changeTiktokSlide;
window.toggleTiktokLike = toggleTiktokLike;
window.revealUltimateGift = revealUltimateGift;
window.closeGiftModal = closeGiftModal;
window.showFirstAppTip = showFirstAppTip;