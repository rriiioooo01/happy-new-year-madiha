/* ================= 1. SETUP & CONFIG ================= */
const bgMusic = document.getElementById('bg-music');
const body = document.body;
const dust1 = document.querySelector('.dust-layer-1');
const dust2 = document.querySelector('.dust-layer-2');

/* ================= 2. PAGE TRANSITIONS ================= */

// --- GO TO PAGE 2 (Dark Mode / Fireworks ON / Dust OFF) ---
document.getElementById('btn-page-1').addEventListener('click', () => {
    // Music
    bgMusic.volume = 0.5;
    bgMusic.play().catch(e => console.log("Audio needed"));

    // Switch Page
    switchPage('page-1', 'page-2');

    // ANIMATION: Fade to Dark & Hide Dust
    setTimeout(() => {
        body.style.transition = "background-color 2s ease";
        body.style.backgroundColor = "#050510"; // Midnight Blue/Black
        
        // Hide Dust
        dust1.style.transition = "opacity 1s";
        dust2.style.transition = "opacity 1s";
        dust1.style.opacity = "0";
        dust2.style.opacity = "0";
        
        // Start Fireworks Loop
        loop(); 
    }, 500);
});

// --- GO TO PAGE 3 (Beige Mode / Fireworks OFF / Dust ON) ---
document.getElementById('btn-page-2').addEventListener('click', () => {
    // Switch Page
    switchPage('page-2', 'page-3');

    // ANIMATION: Fade to Beige & Show Dust
    setTimeout(() => {
        body.style.backgroundColor = "#F5E6CA"; // Back to Paper
        
        // Show Dust
        dust1.style.opacity = "0.6";
        dust2.style.opacity = "0.4";
        
        // Stop Fireworks (Save battery)
        cancelAnimationFrame(animationFrameId);
    }, 500);
});

// Helper Function
function switchPage(hideId, showId) {
    document.getElementById(hideId).classList.remove('visible-page');
    document.getElementById(hideId).classList.add('hidden-page');
    
    setTimeout(() => {
        document.getElementById(showId).classList.remove('hidden-page');
        document.getElementById(showId).classList.add('visible-page');
    }, 1500);
}

/* ================= 3. FIREWORKS ENGINE ================= */
const canvas = document.getElementById('fireworks-canvas');
const ctx = canvas.getContext('2d');
let animationFrameId;

// Resize Canvas
function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

let fireworks = [];
let particles = [];

// Rocket Class (Travels Up)
class Firework {
    constructor(x, y, targetX, targetY) {
        this.x = x; this.y = y;
        this.startX = x; this.startY = y;
        this.targetX = targetX; this.targetY = targetY;
        this.distanceToTarget = Math.hypot(x - targetX, y - targetY);
        this.distanceTraveled = 0;
        this.angle = Math.atan2(targetY - y, targetX - x);
        this.speed = 2;
        this.acceleration = 1.05;
        this.brightness = Math.random() * 50 + 50;
    }
    update(index) {
        this.speed *= this.acceleration;
        let vx = Math.cos(this.angle) * this.speed;
        let vy = Math.sin(this.angle) * this.speed;
        this.distanceTraveled = Math.hypot(this.x - this.startX, this.y - this.startY);

        if(this.distanceTraveled >= this.distanceToTarget) {
            createParticles(this.targetX, this.targetY);
            fireworks.splice(index, 1);
        } else {
            this.x += vx; this.y += vy;
        }
    }
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, 2, 0, Math.PI*2);
        ctx.fillStyle = `hsl(45, 100%, ${this.brightness}%)`; // Gold Color
        ctx.fill();
    }
}

// Particle Class (Explosion)
class Particle {
    constructor(x, y) {
        this.x = x; this.y = y;
        this.angle = Math.random() * Math.PI * 2;
        this.speed = Math.random() * 5 + 1;
        this.friction = 0.95;
        this.gravity = 1;
        this.hue = Math.random() * 50 + 30; // Gold/Orange Hues
        this.brightness = Math.random() * 50 + 50;
        this.alpha = 1;
        this.decay = Math.random() * 0.015 + 0.01;
    }
    update(index) {
        this.speed *= this.friction;
        this.x += Math.cos(this.angle) * this.speed;
        this.y += Math.sin(this.angle) * this.speed + this.gravity;
        this.alpha -= this.decay;
        if(this.alpha <= 0) particles.splice(index, 1);
    }
    draw() {
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = `hsl(${this.hue}, 100%, ${this.brightness}%)`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 2, 0, Math.PI*2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }
}

function createParticles(x, y) {
    for(let i=0; i<30; i++) particles.push(new Particle(x, y));
}

// The Loop
function loop() {
    animationFrameId = requestAnimationFrame(loop);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'; // Trails
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'lighter';

    // Auto Firework (Random)
    if(Math.random() < 0.03) {
        fireworks.push(new Firework(window.innerWidth/2, window.innerHeight, Math.random()*window.innerWidth, Math.random()*window.innerHeight/2));
    }

    fireworks.forEach((fw, i) => { fw.draw(); fw.update(i); });
    particles.forEach((p, i) => { p.draw(); p.update(i); });
}

// INTERACTION: Click/Touch to explode
canvas.addEventListener('mousedown', (e) => {
    fireworks.push(new Firework(window.innerWidth/2, window.innerHeight, e.clientX, e.clientY));
});
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    fireworks.push(new Firework(window.innerWidth/2, window.innerHeight, e.touches[0].clientX, e.touches[0].clientY));
});
// 3. Page 3 -> Page 4
document.getElementById('btn-page-3').addEventListener('click', () => {
    // 1. Scroll to top so the transition looks clean
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // 2. Switch Page
    switchPage('page-3', 'page-4');
    
    // 3. Optional: Fade out music slowly
    let vol = bgMusic.volume;
    let fadeOut = setInterval(() => {
        if (vol > 0.05) { vol -= 0.05; bgMusic.volume = vol; }
        else { clearInterval(fadeOut); bgMusic.pause(); }
    }, 200);
});