const config = {
    nome: "Alissa Neneve",
    mensagemCurta: "Que seu dia seja doce, leve e cheio de carinho.",
    mensagemCarta: "Hoje o aniversário é seu, mas a felicidade é nossa por ter você na vida! Feliz aniversário e que cada novo dia seja uma oportunidade de viver experiências únicas e marcantes.",
    assinatura: "Com carinho, Gabriel Henrique.",
    nomeNosFogos: "Alissa Neneve",
    // Coloque suas fotos na pasta assets e troque os caminhos abaixo.
    fotos: [
        { src: "assets/fotos/foto1.jpg", label: "foto especial" },
        { src: "assets/fotos/foto2.jpg", label: "momento feliz" },
        { src: "assets/fotos/foto3.jpg", label: "lembranca querida" }
    ],
    // Coloque seus videos de gato na pasta assets e troque os caminhos abaixo.
    videos: [],
    musicas: [{
            titulo: "Exagerado",
            artista: "Cazuza",
            capa: "assets/exagerado.jpg",
            trecho: "Exagerado, jogado aos teus pes",
            link: "https://open.spotify.com/search/Exagerado%20Cazuza"
        },
        {
            titulo: "Chicago",
            artista: "Michael Jackson",
            capa: "assets/chicago.jpg",
            trecho: "She said she met me on the tour",
            link: "https://open.spotify.com/search/Chicago%20Michael%20Jackson"
        }
    ]
};

const personName = document.querySelector("#personName");
const letterName = document.querySelector("#letterName");
const shortMessage = document.querySelector(".short-message");
const birthdayText = document.querySelector(".birthday-text");
const signature = document.querySelector(".signature");
const openCard = document.querySelector("#openCard");
const closeLetter = document.querySelector("#closeLetter");
const letter = document.querySelector("#letter");
const photoStrip = document.querySelector("#photoStrip");
const musicList = document.querySelector("#musicList");
const fireworksButton = document.querySelector("#fireworksButton");
const fireworksShow = document.querySelector("#fireworksShow");
const fireworksCanvas = document.querySelector("#fireworksCanvas");
const fireworksHint = document.querySelector("#fireworksHint");
const fireworksContext = fireworksCanvas.getContext("2d", { alpha: false });

personName.textContent = config.nome;
letterName.textContent = config.nome;
shortMessage.textContent = config.mensagemCurta;
birthdayText.textContent = config.mensagemCarta;
signature.textContent = config.assinatura;
renderPhotos();
renderMusicCards();

function renderPhotos() {
    const fallbackPhotos = [
        { label: "bolo e alegria", className: "pixel-photo--cake" },
        { label: "dia colorido", className: "pixel-photo--party" },
        { label: "muito carinho", className: "pixel-photo--hug" }
    ];

    if (config.fotos.length > 0) {
        photoStrip.innerHTML = config.fotos
            .map((foto, index) => `
        <figure class="memory-card">
          <img class="memory-photo" src="${foto.src || foto}" alt="Foto especial ${index + 1}">
          <figcaption>${foto.label || "lembranca especial"}</figcaption>
        </figure>
      `)
            .join("");
        return;
    }

    photoStrip.innerHTML = fallbackPhotos
        .map((foto) => `
      <figure class="memory-card">
        <div class="pixel-photo ${foto.className}"></div>
        <figcaption>${foto.label}</figcaption>
      </figure>
    `)
        .join("");
}

function renderMusicCards() {
    musicList.innerHTML = config.musicas
        .map((musica) => `
      <a class="music-card" href="${musica.link}" target="_blank" rel="noopener noreferrer" aria-label="Abrir ${musica.titulo} no Spotify">
        <img class="music-cover" src="${musica.capa}" alt="Capa da musica ${musica.titulo}">
        <span class="music-info">
          <strong>${musica.titulo}</strong>
          <small>${musica.artista}</small>
          <em>"${musica.trecho}"</em>
        </span>
      </a>
    `)
        .join("");
}

function openLetter() {
    letter.classList.add("is-open");
    letter.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    launchConfetti();
}

function hideLetter() {
    if (fireworksState.active) {
        return;
    }

    letter.classList.remove("is-open");
    letter.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
}

function launchConfetti() {
    const colors = ["#e04775", "#ff765e", "#66d6b3", "#3db7d6", "#ffd166", "#fffdf1"];

    for (let index = 0; index < 38; index += 1) {
        const piece = document.createElement("span");
        piece.className = "confetti";
        piece.style.left = `${Math.random() * 100}vw`;
        piece.style.animationDelay = `${Math.random() * 0.45}s`;
        piece.style.setProperty("--confetti-color", colors[index % colors.length]);
        document.body.appendChild(piece);

        setTimeout(() => piece.remove(), 2300);
    }
}

openCard.addEventListener("click", openLetter);
closeLetter.addEventListener("click", hideLetter);

letter.addEventListener("click", (event) => {
    if (event.target === letter) {
        hideLetter();
    }
});

window.addEventListener("keydown", (event) => {
    if (fireworksState.active) {
        return;
    }

    if (event.key === "Escape" && letter.classList.contains("is-open")) {
        hideLetter();
    }
});

const fireworksState = {
    active: false,
    startedAt: 0,
    lastTime: 0,
    nextLaunch: 0,
    finaleStarted: false,
    finalePoints: [],
    rockets: [],
    particles: [],
    audioContext: null,
    masterGain: null
};

const fireworksColors = [
    "#ff2f7d",
    "#ffd166",
    "#55e6c1",
    "#4cc9f0",
    "#f8f7ff",
    "#ff8fab",
    "#a3ff12",
    "#b388ff"
];

fireworksButton.addEventListener("click", startFireworksShow);
window.addEventListener("resize", resizeFireworksCanvas);

function startFireworksShow() {
    if (fireworksState.active) {
        return;
    }

    resizeFireworksCanvas();
    fireworksState.active = true;
    fireworksState.startedAt = performance.now();
    fireworksState.lastTime = fireworksState.startedAt;
    fireworksState.nextLaunch = 0;
    fireworksState.finaleStarted = false;
    fireworksState.rockets = [];
    fireworksState.particles = [];
    fireworksState.finalePoints = createNamePoints(config.nomeNosFogos);
    fireworksButton.disabled = true;
    fireworksHint.textContent = "show de fogos...";
    fireworksShow.classList.add("is-active");
    fireworksShow.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    startFireworksAudio();
    requestAnimationFrame(updateFireworks);
}

function resizeFireworksCanvas() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    fireworksCanvas.width = Math.floor(window.innerWidth * pixelRatio);
    fireworksCanvas.height = Math.floor(window.innerHeight * pixelRatio);
    fireworksContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function updateFireworks(now) {
    if (!fireworksState.active) {
        return;
    }

    const elapsed = now - fireworksState.startedAt;
    const delta = Math.min((now - fireworksState.lastTime) / 16.67, 2.4);
    fireworksState.lastTime = now;

    fireworksContext.globalCompositeOperation = "source-over";
    fireworksContext.fillStyle = "rgba(0, 0, 0, 0.22)";
    fireworksContext.fillRect(0, 0, window.innerWidth, window.innerHeight);
    drawStars(elapsed);

    if (elapsed < 25000 && now > fireworksState.nextLaunch) {
        launchRandomFirework(elapsed);
        fireworksState.nextLaunch = now + random(520, 1050);
    }

    if (elapsed > 24000 && !fireworksState.finaleStarted) {
        fireworksState.finaleStarted = true;
        fireworksHint.textContent = "final especial...";
        launchNameFinale();
    }

    updateRockets(delta);
    updateParticles(delta);

    if (elapsed >= 31000) {
        finishFireworksShow();
        return;
    }

    requestAnimationFrame(updateFireworks);
}

function launchRandomFirework(elapsed) {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const types = ["ring", "willow", "spiral", "heart", "double"];
    const type = types[Math.floor(Math.random() * types.length)];
    const color = fireworksColors[Math.floor(Math.random() * fireworksColors.length)];
    const secondColor = fireworksColors[Math.floor(Math.random() * fireworksColors.length)];
    const targetX = random(width * 0.12, width * 0.88);
    const targetY = random(height * 0.12, height * 0.54);

    fireworksState.rockets.push({
        x: random(width * 0.15, width * 0.85),
        y: height + 16,
        targetX,
        targetY,
        vx: random(-0.8, 0.8),
        vy: random(-10.5, -7.2),
        color,
        secondColor,
        type,
        trail: [],
        age: elapsed
    });

    playLaunchSound();
}

function updateRockets(delta) {
    for (let index = fireworksState.rockets.length - 1; index >= 0; index -= 1) {
        const rocket = fireworksState.rockets[index];
        rocket.trail.push({ x: rocket.x, y: rocket.y });
        if (rocket.trail.length > 6) {
            rocket.trail.shift();
        }

        rocket.x += rocket.vx * delta;
        rocket.y += rocket.vy * delta;
        rocket.vy += 0.12 * delta;

        drawTrail(rocket.trail, rocket.color);
        drawGlow(rocket.x, rocket.y, 2.8, rocket.color, 0.95);

        const reachedTarget = rocket.y <= rocket.targetY;
        const falling = rocket.vy > -1.2;
        if (reachedTarget || falling) {
            explodeFirework(rocket.x, rocket.y, rocket.type, rocket.color, rocket.secondColor);
            fireworksState.rockets.splice(index, 1);
        }
    }
}

function explodeFirework(x, y, type, color, secondColor) {
    if (type === "ring") {
        createBurst(x, y, 38, color, 3.4, 5.6);
    } else if (type === "willow") {
        createBurst(x, y, 48, color, 2, 4.2, 0.08, 0.965);
    } else if (type === "spiral") {
        createSpiral(x, y, color, secondColor);
    } else if (type === "heart") {
        createHeart(x, y, color);
    } else {
        createBurst(x - 22, y, 26, color, 2.8, 4.8);
        createBurst(x + 22, y + 10, 26, secondColor, 2.8, 4.8);
    }

    playExplosionSound(type);
}

function createBurst(x, y, amount, color, minSpeed, maxSpeed, gravity = 0.045, fade = 0.975) {
    for (let index = 0; index < amount; index += 1) {
        const angle = (Math.PI * 2 * index) / amount + random(-0.08, 0.08);
        const speed = random(minSpeed, maxSpeed);
        fireworksState.particles.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            gravity,
            friction: 0.985,
            alpha: 1,
            fade,
            size: random(1.3, 3.3),
            color,
            sparkle: Math.random() > 0.55
        });
    }
}

function createSpiral(x, y, color, secondColor) {
    for (let index = 0; index < 46; index += 1) {
        const angle = index * 0.42;
        const speed = 1.5 + index * 0.052;
        fireworksState.particles.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            gravity: 0.035,
            friction: 0.988,
            alpha: 1,
            fade: 0.978,
            size: random(1.4, 3),
            color: index % 2 ? color : secondColor,
            sparkle: true
        });
    }
}

function createHeart(x, y, color) {
    for (let index = 0; index < 52; index += 1) {
        const t = (Math.PI * 2 * index) / 52;
        const heartX = 16 * Math.sin(t) ** 3;
        const heartY = -(
            13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t)
        );
        fireworksState.particles.push({
            x,
            y,
            vx: heartX * 0.25,
            vy: heartY * 0.25,
            gravity: 0.035,
            friction: 0.986,
            alpha: 1,
            fade: 0.978,
            size: random(1.6, 3.4),
            color,
            sparkle: true
        });
    }
}

function launchNameFinale() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const colors = ["#fff7ad", "#ff4d9d", "#67e8f9", "#b8ff6a"];

    fireworksState.finalePoints.forEach((point, index) => {
        const startX = width / 2 + random(-42, 42);
        const startY = height + random(20, 120);
        const delay = (index % 90) * 8;

        setTimeout(() => {
            if (!fireworksState.active) {
                return;
            }

            fireworksState.particles.push({
                x: startX,
                y: startY,
                targetX: point.x,
                targetY: point.y,
                vx: 0,
                vy: 0,
                gravity: 0,
                friction: 1,
                alpha: 1,
                fade: 0.996,
                size: point.size,
                color: colors[index % colors.length],
                sparkle: true,
                isName: true
            });

            if (index % 70 === 0) {
                playExplosionSound("name");
            }
        }, delay);
    });
}

function createNamePoints(name) {
    const helperCanvas = document.createElement("canvas");
    const helperContext = helperCanvas.getContext("2d");
    const width = Math.floor(Math.min(window.innerWidth * 0.92, 720));
    const height = Math.floor(Math.min(window.innerHeight * 0.28, 180));
    helperCanvas.width = width;
    helperCanvas.height = height;
    helperContext.clearRect(0, 0, width, height);
    helperContext.fillStyle = "#ffffff";
    helperContext.textAlign = "center";
    helperContext.textBaseline = "middle";
    helperContext.font = `900 ${Math.floor(Math.min(width / 8.4, height * 0.45))}px Verdana, sans-serif`;
    helperContext.fillText(name, width / 2, height / 2);

    const image = helperContext.getImageData(0, 0, width, height).data;
    const points = [];
    const gap = window.innerWidth < 430 ? 9 : 7;
    const offsetX = (window.innerWidth - width) / 2;
    const offsetY = window.innerHeight * 0.3;

    for (let y = 0; y < height; y += gap) {
        for (let x = 0; x < width; x += gap) {
            const alpha = image[(y * width + x) * 4 + 3];
            if (alpha > 80 && Math.random() > 0.18) {
                points.push({
                    x: offsetX + x,
                    y: offsetY + y,
                    size: random(1.5, 3.2)
                });
            }
        }
    }

    return points.slice(0, 430);
}

function updateParticles(delta) {
    fireworksContext.globalCompositeOperation = "lighter";

    for (let index = fireworksState.particles.length - 1; index >= 0; index -= 1) {
        const particle = fireworksState.particles[index];

        if (particle.isName) {
            particle.x += (particle.targetX - particle.x) * 0.055 * delta;
            particle.y += (particle.targetY - particle.y) * 0.055 * delta;
            particle.alpha *= particle.fade;
        } else {
            particle.vx *= particle.friction;
            particle.vy = particle.vy * particle.friction + particle.gravity * delta;
            particle.x += particle.vx * delta;
            particle.y += particle.vy * delta;
            particle.alpha *= particle.fade;
        }

        if (particle.sparkle && Math.random() > 0.82) {
            drawGlow(particle.x, particle.y, particle.size + 2, "#ffffff", particle.alpha * 0.7);
        }

        drawGlow(particle.x, particle.y, particle.size, particle.color, particle.alpha);

        if (particle.alpha < 0.025) {
            fireworksState.particles.splice(index, 1);
        }
    }
}

function drawTrail(trail, color) {
    fireworksContext.globalCompositeOperation = "lighter";
    for (let index = 0; index < trail.length; index += 1) {
        const point = trail[index];
        drawGlow(point.x, point.y, 2, color, index / trail.length);
    }
}

function drawGlow(x, y, size, color, alpha) {
    fireworksContext.globalAlpha = Math.max(0, Math.min(alpha, 1));
    fireworksContext.fillStyle = color;
    fireworksContext.shadowBlur = size * 5;
    fireworksContext.shadowColor = color;
    fireworksContext.beginPath();
    fireworksContext.arc(x, y, size, 0, Math.PI * 2);
    fireworksContext.fill();
    fireworksContext.shadowBlur = 0;
    fireworksContext.globalAlpha = 1;
}

function drawStars(elapsed) {
    fireworksContext.globalCompositeOperation = "source-over";
    fireworksContext.fillStyle = "rgba(255, 255, 255, 0.55)";
    for (let index = 0; index < 10; index += 1) {
        const x = ((index * 97) % Math.max(window.innerWidth, 1)) + Math.sin(elapsed * 0.001 + index) * 8;
        const y = ((index * 53) % Math.max(window.innerHeight * 0.55, 1)) + 16;
        fireworksContext.fillRect(x, y, 1.5, 1.5);
    }
}

function finishFireworksShow() {
    fireworksState.active = false;
    fireworksShow.classList.remove("is-active");
    fireworksShow.setAttribute("aria-hidden", "true");
    fireworksButton.disabled = false;
    fireworksHint.textContent = "prepare-se...";
    fireworksContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
    stopFireworksAudio();
    document.body.style.overflow = letter.classList.contains("is-open") ? "hidden" : "";
}

function startFireworksAudio() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) {
        return;
    }

    if (!fireworksState.audioContext) {
        fireworksState.audioContext = new AudioContext();
        fireworksState.masterGain = fireworksState.audioContext.createGain();
        fireworksState.masterGain.gain.value = 0.16;
        fireworksState.masterGain.connect(fireworksState.audioContext.destination);
    }

    fireworksState.audioContext.resume();
}

function stopFireworksAudio() {
    if (!fireworksState.masterGain || !fireworksState.audioContext) {
        return;
    }

    const now = fireworksState.audioContext.currentTime;
    fireworksState.masterGain.gain.cancelScheduledValues(now);
    fireworksState.masterGain.gain.setValueAtTime(fireworksState.masterGain.gain.value, now);
    fireworksState.masterGain.gain.linearRampToValueAtTime(0.001, now + 0.35);
    setTimeout(() => {
        if (fireworksState.masterGain) {
            fireworksState.masterGain.gain.value = 0.16;
        }
    }, 420);
}

function playLaunchSound() {
    const audio = fireworksState.audioContext;
    if (!audio || !fireworksState.masterGain) {
        return;
    }

    const now = audio.currentTime;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(random(360, 520), now);
    oscillator.frequency.exponentialRampToValueAtTime(random(900, 1400), now + 0.32);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    oscillator.connect(gain);
    gain.connect(fireworksState.masterGain);
    oscillator.start(now);
    oscillator.stop(now + 0.45);
}

function playExplosionSound(type) {
    const audio = fireworksState.audioContext;
    if (!audio || !fireworksState.masterGain) {
        return;
    }

    const now = audio.currentTime;
    const duration = type === "willow" ? 0.8 : 0.48;
    const bufferSize = Math.floor(audio.sampleRate * duration);
    const buffer = audio.createBuffer(1, bufferSize, audio.sampleRate);
    const data = buffer.getChannelData(0);

    for (let index = 0; index < bufferSize; index += 1) {
        const progress = index / bufferSize;
        const envelope = (1 - progress) ** 2;
        data[index] = (Math.random() * 2 - 1) * envelope;
    }

    const noise = audio.createBufferSource();
    const noiseGain = audio.createGain();
    const filter = audio.createBiquadFilter();
    noise.buffer = buffer;
    filter.type = "bandpass";
    filter.frequency.value = type === "name" ? 1200 : random(300, 900);
    filter.Q.value = 0.8;
    noiseGain.gain.setValueAtTime(type === "name" ? 0.24 : 0.2, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(fireworksState.masterGain);
    noise.start(now);

    const boom = audio.createOscillator();
    const boomGain = audio.createGain();
    boom.type = "triangle";
    boom.frequency.setValueAtTime(random(70, 120), now);
    boom.frequency.exponentialRampToValueAtTime(35, now + 0.34);
    boomGain.gain.setValueAtTime(0.15, now);
    boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
    boom.connect(boomGain);
    boomGain.connect(fireworksState.masterGain);
    boom.start(now);
    boom.stop(now + 0.42);
}

function random(min, max) {
    return Math.random() * (max - min) + min;
}