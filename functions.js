/* =========================================================
   CONFIGURACIÓN DE TAILWIND CSS
========================================================= */
if (typeof tailwind !== 'undefined') {
    tailwind.config = {
        theme: {
            extend: {
                fontFamily: {
                    'serif-elegant': ['"Playfair Display"', 'serif'],
                    'sans-clean': ['"Montserrat"', 'sans-serif'],
                    'script': ['"Great Vibes"', 'cursive'],
                },
                colors: {
                    'night-deep': '#070b19',
                    'night-mid': '#0f172a',
                    'gold-light': '#f9e596',
                    'gold-main': '#d4af37',
                    'gold-dark': '#996515',
                    'christmas-red': '#9b1c2c',
                    'festival-orange': '#ff4d00',
                }
            }
        }
    };
}

/* =========================================================
   JAVASCRIPT: Contador CDMX, Nieve, Confeti e Interacciones
========================================================= */
document.addEventListener('DOMContentLoaded', () => {
    // Fecha objetivo exacta: 25 de diciembre de 2026 a las 00:00 horas CDMX (UTC-6)
    const TARGET_DATE = new Date('2026-12-25T00:00:00-06:00').getTime();

    // Referencias del DOM
    const lockedView = document.getElementById('lockedView');
    const readyView = document.getElementById('readyView');
    const unlockedView = document.getElementById('unlockedView');
    const lockedGiftBtn = document.getElementById('lockedGiftBtn');
    const lockedMessage = document.getElementById('lockedMessage');
    const openGiftBtn = document.getElementById('openGiftBtn');
    const celebrateAgainBtn = document.getElementById('celebrateAgainBtn');

    const cdDays = document.getElementById('cdDays');
    const cdHours = document.getElementById('cdHours');
    const cdMinutes = document.getElementById('cdMinutes');
    const cdSeconds = document.getElementById('cdSeconds');

    // Estado de la aplicación
    let isGiftOpened = false;
    let isTimeUp = false;

    // Mensajes tiernos al tocar el regalo bloqueado
    const sweetMessages = [
        '¡Todavía no, amor! Espera hasta Navidad 🎄✨',
        '¡Paciencia, Amor! Ya falta poquito para tu sorpresa 💝',
        'Shhh... es un secreto hasta las 12:00 AM del 25 de diciembre 🔒✨',
        '¡Te va a encantar, mi amor! Espera la medianoche 🎅❤️'
    ];
    let msgIndex = 0;

    /**
     * Actualiza la vista visible según el estado actual
     */
    function updateUIState() {
        if (!isTimeUp) {
            lockedView.classList.remove('hidden');
            readyView.classList.add('hidden');
            unlockedView.classList.add('hidden');
            unlockedView.classList.remove('flex');
        } else if (!isGiftOpened) {
            lockedView.classList.add('hidden');
            readyView.classList.remove('hidden');
            unlockedView.classList.add('hidden');
            unlockedView.classList.remove('flex');
        } else {
            lockedView.classList.add('hidden');
            readyView.classList.add('hidden');
            unlockedView.classList.remove('hidden');
            unlockedView.classList.add('flex');
        }
    }

    /**
     * Actualiza el contador regresivo cada segundo
     */
    function updateCountdown() {
        const now = Date.now();
        const distance = TARGET_DATE - now;

        if (distance <= 0) {
            if (!isTimeUp) {
                isTimeUp = true;
                updateUIState();
            }
            cdDays.textContent = '00';
            cdHours.textContent = '00';
            cdMinutes.textContent = '00';
            cdSeconds.textContent = '00';
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        cdDays.textContent = String(days).padStart(2, '0');
        cdHours.textContent = String(hours).padStart(2, '0');
        cdMinutes.textContent = String(minutes).padStart(2, '0');
        cdSeconds.textContent = String(seconds).padStart(2, '0');
    }

    // Evento al tocar el regalo bloqueado
    lockedGiftBtn.addEventListener('click', () => {
        lockedGiftBtn.classList.remove('animate-shake');
        void lockedGiftBtn.offsetWidth; // Reiniciar animación CSS
        lockedGiftBtn.classList.add('animate-shake');

        lockedMessage.textContent = sweetMessages[msgIndex];
        lockedMessage.classList.add('bg-amber-400/15', 'border', 'border-amber-300/30', 'text-amber-100');
        msgIndex = (msgIndex + 1) % sweetMessages.length;
    });

    // Evento al hacer clic en "Abrir mi regalo"
    openGiftBtn.addEventListener('click', () => {
        isGiftOpened = true;
        updateUIState();
        launchConfetti(160);
    });

    // Botón para lanzar más confeti
    celebrateAgainBtn.addEventListener('click', () => {
        launchConfetti(140);
    });

    /* =========================================================
       ANIMACIÓN DE NIEVE Y ESTRELLAS (Canvas 1)
    ========================================================= */
    const snowCanvas = document.getElementById('snowCanvas');
    const snowCtx = snowCanvas.getContext('2d');
    let snowflakes = [];

    /* =========================================================
       ANIMACIÓN DE CONFETI Y DESTELLOS DORADOS (Canvas 2)
    ========================================================= */
    const confettiCanvas = document.getElementById('confettiCanvas');
    const confettiCtx = confettiCanvas.getContext('2d');
    let confettiPieces = [];
    let confettiAnimating = false;

    const confettiColors = ['#f9e596', '#d4af37', '#e8b4a0', '#f5d0c5', '#fff8f0', '#fbbf24'];

    function resizeCanvases() {
        snowCanvas.width = window.innerWidth;
        snowCanvas.height = window.innerHeight;
        confettiCanvas.width = window.innerWidth;
        confettiCanvas.height = window.innerHeight;
    }

    function initSnow() {
        snowflakes = [];
        const count = Math.min(90, Math.floor(window.innerWidth / 14));
        for (let i = 0; i < count; i++) {
            snowflakes.push({
                x: Math.random() * snowCanvas.width,
                y: Math.random() * snowCanvas.height,
                radius: Math.random() * 2.5 + 0.8,
                speedY: Math.random() * 0.8 + 0.3,
                speedX: Math.random() * 0.4 - 0.2,
                opacity: Math.random() * 0.65 + 0.2
            });
        }
    }

    function animateSnow() {
        snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
        for (const flake of snowflakes) {
            snowCtx.beginPath();
            snowCtx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
            snowCtx.fillStyle = `rgba(255, 250, 235, ${flake.opacity})`;
            snowCtx.fill();

            flake.y += flake.speedY;
            flake.x += flake.speedX + Math.sin(flake.y * 0.01) * 0.2;

            if (flake.y > snowCanvas.height) {
                flake.y = -5;
                flake.x = Math.random() * snowCanvas.width;
            }
            if (flake.x > snowCanvas.width) flake.x = 0;
            if (flake.x < 0) flake.x = snowCanvas.width;
        }
        requestAnimationFrame(animateSnow);
    }

    function launchConfetti(amount = 120) {
        for (let i = 0; i < amount; i++) {
            confettiPieces.push({
                x: confettiCanvas.width * (0.2 + Math.random() * 0.6),
                y: confettiCanvas.height * 0.35 + (Math.random() * 80 - 40),
                size: Math.random() * 7 + 4,
                color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
                vx: (Math.random() - 0.5) * 14,
                vy: (Math.random() - 0.85) * 15,
                gravity: 0.28,
                rotation: Math.random() * 360,
                rotationSpeed: (Math.random() - 0.5) * 10,
                opacity: 1
            });
        }
        if (!confettiAnimating) {
            confettiAnimating = true;
            animateConfetti();
        }
    }

    function animateConfetti() {
        confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

        for (let i = confettiPieces.length - 1; i >= 0; i--) {
            const p = confettiPieces[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += p.gravity;
            p.vx *= 0.99;
            p.rotation += p.rotationSpeed;
            p.opacity -= 0.0065;

            if (p.opacity <= 0 || p.y > confettiCanvas.height + 20) {
                confettiPieces.splice(i, 1);
                continue;
            }

            confettiCtx.save();
            confettiCtx.translate(p.x, p.y);
            confettiCtx.rotate((p.rotation * Math.PI) / 180);
            confettiCtx.globalAlpha = p.opacity;
            confettiCtx.fillStyle = p.color;
            confettiCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
            confettiCtx.restore();
        }

        if (confettiPieces.length > 0) {
            requestAnimationFrame(animateConfetti);
        } else {
            confettiAnimating = false;
        }
    }

    // Inicialización al cargar la página
    window.addEventListener('resize', () => {
        resizeCanvases();
        initSnow();
    });

    resizeCanvases();
    initSnow();
    animateSnow();
    updateCountdown();
    updateUIState();
    setInterval(updateCountdown, 1000);
});