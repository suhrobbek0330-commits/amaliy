/* =========================================
   Cisco Packet Tracer — Presentation Script
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {

    // ——— Particle Canvas ———
    const canvas = document.getElementById('particleCanvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let w, h;

    function resizeCanvas() {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Particle {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * w;
            this.y = Math.random() * h;
            this.size = Math.random() * 2 + 0.5;
            this.speedX = (Math.random() - 0.5) * 0.3;
            this.speedY = (Math.random() - 0.5) * 0.3;
            this.opacity = Math.random() * 0.3 + 0.05;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.x < 0 || this.x > w) this.speedX *= -1;
            if (this.y < 0 || this.y > h) this.speedY *= -1;
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(99, 102, 241, ${this.opacity})`;
            ctx.fill();
        }
    }

    // Create particles
    const particleCount = Math.min(80, Math.floor(w * h / 15000));
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }

    function drawLines() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 150) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(99, 102, 241, ${0.06 * (1 - dist / 150)})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, w, h);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        drawLines();
        requestAnimationFrame(animateParticles);
    }
    animateParticles();

    // ——— Navbar scroll ———
    const nav = document.getElementById('nav');
    const btt = document.getElementById('btt');

    window.addEventListener('scroll', () => {
        const sy = window.scrollY;
        nav.classList.toggle('scrolled', sy > 60);
        btt.classList.toggle('show', sy > 400);
    });

    // ——— Mobile menu ———
    const burger = document.getElementById('navBurger');
    const navLinks = document.getElementById('navLinks');

    burger.addEventListener('click', () => {
        navLinks.classList.toggle('open');
        burger.classList.toggle('active');
    });

    // Close menu on link click
    navLinks.querySelectorAll('.nav__link').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('open');
            burger.classList.remove('active');
        });
    });

    // ——— Back to top ———
    btt.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // ——— Active nav link on scroll ———
    const sections = document.querySelectorAll('section[id]');
    const navLinksAll = document.querySelectorAll('.nav__link');

    function updateActiveLink() {
        const scrollPos = window.scrollY + 200;
        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');
            if (scrollPos >= top && scrollPos < top + height) {
                navLinksAll.forEach(l => l.classList.remove('active'));
                const activeLink = document.querySelector(`.nav__link[data-section="${id}"]`);
                if (activeLink) activeLink.classList.add('active');
            }
        });
    }
    window.addEventListener('scroll', updateActiveLink);

    // ——— Reveal on scroll ———
    const revealElements = document.querySelectorAll('.reveal');

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // ——— 3D tilt on device cards ———
    const devCards = document.querySelectorAll('.dev-card__face');
    devCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / 12;
            const rotateY = (centerX - x) / 12;
            card.style.transform = `perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });

    // ——— Parallax on hero scene ———
    const heroScene = document.querySelector('.hero__scene');
    if (heroScene) {
        document.addEventListener('mousemove', (e) => {
            const x = (e.clientX / w - 0.5) * 20;
            const y = (e.clientY / h - 0.5) * 10;
            heroScene.style.transform = `perspective(800px) rotateY(${x * 0.3}deg) rotateX(${-y * 0.3}deg)`;
        });
    }

    // ——— Typing effect for terminal ———
    const terminals = document.querySelectorAll('.terminal');
    const termObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const lines = entry.target.querySelectorAll('.term-body p');
                lines.forEach((line, i) => {
                    line.style.opacity = '0';
                    line.style.transform = 'translateX(-10px)';
                    line.style.transition = `opacity 0.4s ease ${i * 0.15}s, transform 0.4s ease ${i * 0.15}s`;
                    setTimeout(() => {
                        line.style.opacity = '1';
                        line.style.transform = 'translateX(0)';
                    }, 100);
                });
                termObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    terminals.forEach(t => termObserver.observe(t));

    // ——— Quiz card hover counter ———
    const quizCards = document.querySelectorAll('.qq');
    quizCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            const num = card.querySelector('.qq-n');
            if (num) {
                num.style.color = 'var(--accent)';
                num.style.transform = 'scale(1.2)';
                num.style.transition = 'all 0.3s ease';
            }
        });
        card.addEventListener('mouseleave', () => {
            const num = card.querySelector('.qq-n');
            if (num) {
                num.style.color = '';
                num.style.transform = '';
            }
        });
    });

    // ——— Smooth scroll for anchor links ———
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(anchor.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // =========================================
    //  INTERACTIVE QUIZ GAME — "Tarmoq Battle"
    //  3 Modes: Classic, Speed, Cable Match
    //  Features: Lifelines, Streaks, Confetti
    // =========================================

    const TEAM_COLORS = ['#6366f1', '#22d3ee', '#4ade80', '#fb923c', '#f472b6', '#a78bfa'];
    const DEFAULT_NAMES = ['Routerlar', 'Switchlar', 'Serverlar', 'Hublar'];

    // ---- CLASSIC MODE QUESTIONS (with categories, difficulty, hints) ----
    const CLASSIC_QUESTIONS = [
        { q: "Router OSI modelining qaysi darajasida ishlaydi?", opts: ["1-Physical", "2-Data Link", "3-Network", "4-Transport"], answer: 2, cat: "📡 OSI Model", diff: "easy", hint: "Routerlar IP manzillar bilan ishlaydi" },
        { q: "Copper Straight-Through kabeli qachon ishlatiladi?", opts: ["Bir xil qurilmalar", "Turli darajadagi qurilmalar", "Faqat routerlar", "Faqat serverlar"], answer: 1, cat: "🔌 Kabellar", diff: "easy", hint: "PC — Switch orasida" },
        { q: "Switch paketlarni qanday uzatadi?", opts: ["Barcha portlarga", "Faqat manzillangan MAC portga", "Birinchi portga", "Tasodifiy portga"], answer: 1, cat: "🔀 Switch", diff: "easy", hint: "MAC adresi bo'yicha filtrlaydi" },
        { q: "Hub qanday ishlaydi?", opts: ["Filtrlaydi", "Kerakli portga", "Barcha portlarga takrorlaydi", "Saqlaydi"], answer: 2, cat: "📦 Hub", diff: "easy", hint: "Eng oddiy tarmoq qurilmasi" },
        { q: "Ping buyrug'i nima uchun?", opts: ["Fayl uzatish", "IP o'zgartirish", "Tarmoq ulanishini tekshirish", "Qayta yuklash"], answer: 2, cat: "💻 Buyruqlar", diff: "easy", hint: "ICMP protokolidan foydalanadi" },
        { q: "Cross-Over kabeli qachon ishlatiladi?", opts: ["PC-Switch", "Bir xil qurilmalar", "Router-Server", "PC-Hub"], answer: 1, cat: "🔌 Kabellar", diff: "medium", hint: "Masalan: Switch-Switch yoki PC-PC" },
        { q: "To'g'ri IP manzil formati?", opts: ["192.168.1.256", "192.168.1.10", "192.168.1", "192.168.1.10.5"], answer: 1, cat: "🌐 IP", diff: "easy", hint: "Har bir oktet 0-255 oralig'ida" },
        { q: "Subnet Mask 255.255.255.0 nimani bildiradi?", opts: ["1 qurilma", "254 host adresi", "1 tarmoq", "Gateway adresi"], answer: 1, cat: "🌐 IP", diff: "medium", hint: "/24 prefiksi sifatida ham taniladi" },
        { q: "Repeater asosiy vazifasi?", opts: ["Filtrlash", "Signal kuchaytirish", "IP boshqarish", "Yo'naltirish"], answer: 1, cat: "📡 Qurilmalar", diff: "easy", hint: "1-daraja (Physical) qurilmasi" },
        { q: "Simulation rejimi nima uchun?", opts: ["Saqlash", "Paketlar vizualizatsiyasi", "O'chirish", "Dastur o'rnatish"], answer: 1, cat: "🖥 CPT", diff: "easy", hint: "Paketlar harakatini ko'rish" },
        { q: "OSI modelining nechta darajasi bor?", opts: ["5", "6", "7", "8"], answer: 2, cat: "📡 OSI Model", diff: "medium", hint: "Application eng yuqori daraja" },
        { q: "Default Gateway nima uchun kerak?", opts: ["Saqlash", "Boshqa tarmoqlarga chiqish", "Yoqish", "Monitor sozlash"], answer: 1, cat: "🌐 IP", diff: "medium", hint: "Routerning IP manzili" },
        { q: "Fiber optik kabelning afzalligi?", opts: ["Eng arzon", "Yuqori tezlik + katta masofa", "Faqat telefon", "Qalin va og'ir"], answer: 1, cat: "🔌 Kabellar", diff: "medium", hint: "Yorug'lik signallarini uzatadi" },
        { q: "Console kabeli nima uchun?", opts: ["Internet", "Qurilmani boshqarish", "Printer", "Monitor"], answer: 1, cat: "🔌 Kabellar", diff: "medium", hint: "RJ-45 dan RS-232 ga" },
        { q: "ASA 5505 qanday qurilma?", opts: ["Router", "Switch", "Firewall", "Server"], answer: 2, cat: "🔒 Xavfsizlik", diff: "hard", hint: "Cisco xavfsizlik mahsuloti" },
        { q: "VLAN nima?", opts: ["Virtual Router", "Virtual LAN", "VPN turi", "Virus filtri"], answer: 1, cat: "🔀 Switch", diff: "hard", hint: "Bitta switchda bir nechta tarmoq" },
        { q: "TCP/IP modelida nechta daraja?", opts: ["3", "4", "5", "7"], answer: 1, cat: "📡 OSI Model", diff: "hard", hint: "OSI dan kamroq" },
        { q: "DHCP protokoli nima qiladi?", opts: ["DNS so'rov", "IP avtomatik berish", "Fayl uzatish", "Paket filtrlash"], answer: 1, cat: "🌐 Protokollar", diff: "medium", hint: "Dynamic Host Configuration" },
        { q: "Ethernet standarti qaysi kabel turini ishlatadi?", opts: ["Fiber", "Coaxial", "Twisted pair (UTP)", "Barcha turlarni"], answer: 3, cat: "🔌 Kabellar", diff: "hard", hint: "RJ-45 konnektorli" },
        { q: "NAT texnologiyasi nima qiladi?", opts: ["Paket filtrlash", "IP manzillarni tarjima qilish", "DNS xizmat", "MAC filtrlash"], answer: 1, cat: "🌐 Protokollar", diff: "hard", hint: "Ichki IP → Tashqi IP" }
    ];

    // ---- SPEED MODE QUESTIONS (True/False) ----
    const SPEED_QUESTIONS = [
        { q: "Router OSI modelining 3-darajasida ishlaydi", answer: true },
        { q: "Hub barcha portlarga paketlarni takrorlaydi", answer: true },
        { q: "Switch 1-darajada (Physical) ishlaydi", answer: false },
        { q: "IP manzil 192.168.1.256 to'g'ri formatda", answer: false },
        { q: "Fiber optik kabel mis kabeldan tezroq", answer: true },
        { q: "Ping buyrug'i ICMP protokolidan foydalanadi", answer: true },
        { q: "Cross-Over kabeli PC ni switchga ulashda ishlatiladi", answer: false },
        { q: "DHCP IP manzillarni avtomatik ravishda tayinlaydi", answer: true },
        { q: "Subnet Mask tarmoqning hajmini belgilaydi", answer: true },
        { q: "TCP protokoli ishonchsiz (unreliable) protokol", answer: false },
        { q: "OSI modelida 7 ta daraja bor", answer: true },
        { q: "Default Gateway boshqa tarmoqlarga chiqish uchun kerak", answer: true },
        { q: "Repeater signalni kuchaytirish uchun ishlatiladi", answer: true },
        { q: "UDP protokoli TCP dan sekinroq", answer: false },
        { q: "Console kabeli qurilmani boshqarish uchun ishlatiladi", answer: true },
        { q: "VLAN — bu Virtual Local Area Network", answer: true },
        { q: "MAC manzil 48 bitdan iborat", answer: true },
        { q: "Bridge 3-daraja qurilmasi", answer: false },
        { q: "ASA 5505 — bu Cisco Firewall qurilmasi", answer: true },
        { q: "NAT ichki IP manzillarni tashqi IP ga o'zgartiradi", answer: true }
    ];

    // ---- CABLE MATCH SCENARIOS ----
    const CABLE_SCENARIOS = [
        { dev1: "💻 PC", dev2: "🔀 Switch", answer: "Straight-Through", icon1: "💻", icon2: "🔀" },
        { dev1: "🔀 Switch", dev2: "🔀 Switch", answer: "Cross-Over", icon1: "🔀", icon2: "🔀" },
        { dev1: "💻 PC", dev2: "🖥 Router", answer: "Cross-Over", icon1: "💻", icon2: "🖥" },
        { dev1: "🖥 Router", dev2: "🔀 Switch", answer: "Straight-Through", icon1: "🖥", icon2: "🔀" },
        { dev1: "💻 PC", dev2: "🖥 Router (Console)", answer: "Console", icon1: "💻", icon2: "🖥" },
        { dev1: "🖥 Router", dev2: "🖥 Router", answer: "Cross-Over", icon1: "🖥", icon2: "🖥" },
        { dev1: "💻 PC", dev2: "📦 Hub", answer: "Straight-Through", icon1: "💻", icon2: "📦" },
        { dev1: "🔀 Switch", dev2: "🖥 Router (Fiber)", answer: "Fiber", icon1: "🔀", icon2: "🖥" }
    ];

    const CABLE_CHOICES = [
        { name: "Straight-Through", color: "#22d3ee" },
        { name: "Cross-Over", color: "#fb923c" },
        { name: "Console", color: "#a78bfa" },
        { name: "Fiber", color: "#4ade80" }
    ];

    // ---------- Game State ----------
    let G = {
        mode: 'classic',
        teams: [],
        currentTeamIdx: 0,
        currentQ: 0,
        timePerQ: 20,
        timerInterval: null,
        timeLeft: 20,
        totalCorrect: 0,
        totalWrong: 0,
        shuffledQuestions: [],
        streak: 0,
        maxStreak: 0,
        doubleActive: false,
        lifelines: { '5050': false, skip: false, double: false, hint: false },
        cableScenarios: [],
        currentCableRound: 0
    };

    // ---------- Multiplayer State ----------
    let M = {
        socket: null,
        isOnline: false,
        roomCode: '',
        players: [], // {id, name, avatar, score, answers, answeredCount}
        connected: false
    };

    // ---------- DOM Refs ----------
    const $ = id => document.getElementById(id);
    const $setup = $('gameSetup'), $play = $('gamePlay'), $results = $('gameResults');
    const $scoreboard = $('gameScoreboard'), $streakBar = $('streakBar');
    const $qNum = $('qNum'), $qTeam = $('qTeam'), $qText = $('qText');
    const $qOptions = $('qOptions'), $qProgressBar = $('qProgressBar');
    const $qCat = $('qCat'), $qDiff = $('qDiff'), $hintBox = $('hintBox'), $hintText = $('hintText');
    const $timerVal = $('timerVal'), $timerCircle = $('timerCircle'), $timerRing = $('timerRing');
    const $feedback = $('gameFeedback'), $gfIcon = $('gfIcon'), $gfTitle = $('gfTitle'), $gfDesc = $('gfDesc');
    const $gfStreak = $('gfStreak'), $gfStreakVal = $('gfStreakVal');
    const $grTitle = $('grTitle'), $grSubtitle = $('grSubtitle'), $grPodium = $('grPodium');
    const $grStats = $('grStats'), $grDetailStats = $('grDetailStats');
    const $lifelines = $('lifelines'), $cableWrap = $('cableMatchWrap');
    const $streakText = $('streakText'), $streakMult = $('streakMultiplier');
    const confettiCanvas = $('confettiCanvas');
    const confCtx = confettiCanvas ? confettiCanvas.getContext('2d') : null;

    // ---------- Confetti System ----------
    let confetti = [];
    let confettiRunning = false;

    function resizeConfetti() {
        if (!confettiCanvas) return;
        const sec = confettiCanvas.closest('.section') || confettiCanvas.parentElement;
        confettiCanvas.width = sec.offsetWidth;
        confettiCanvas.height = sec.offsetHeight;
    }
    resizeConfetti();
    window.addEventListener('resize', resizeConfetti);

    function spawnConfetti(count = 80) {
        if (!confCtx) return;
        resizeConfetti();
        const colors = ['#6366f1', '#22d3ee', '#4ade80', '#fb923c', '#f472b6', '#fbbf24', '#a78bfa'];
        for (let i = 0; i < count; i++) {
            confetti.push({
                x: Math.random() * confettiCanvas.width,
                y: -20 - Math.random() * 200,
                w: 6 + Math.random() * 6,
                h: 4 + Math.random() * 4,
                color: colors[Math.floor(Math.random() * colors.length)],
                vy: 2 + Math.random() * 4,
                vx: (Math.random() - .5) * 3,
                rot: Math.random() * 360,
                rotSpeed: (Math.random() - .5) * 10,
                life: 120 + Math.random() * 60
            });
        }
        if (!confettiRunning) { confettiRunning = true; animateConfetti(); }
    }

    function animateConfetti() {
        if (!confCtx || confetti.length === 0) { confettiRunning = false; confCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height); return; }
        confCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        confetti.forEach(c => {
            c.x += c.vx;
            c.y += c.vy;
            c.rot += c.rotSpeed;
            c.life--;
            const alpha = Math.min(1, c.life / 30);
            confCtx.save();
            confCtx.translate(c.x, c.y);
            confCtx.rotate(c.rot * Math.PI / 180);
            confCtx.globalAlpha = alpha;
            confCtx.fillStyle = c.color;
            confCtx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
            confCtx.restore();
        });
        confetti = confetti.filter(c => c.life > 0 && c.y < confettiCanvas.height + 50);
        requestAnimationFrame(animateConfetti);
    }

    // ---------- Game Mode Selector ----------
    document.querySelectorAll('.gs-mode').forEach(m => {
        m.addEventListener('click', () => {
            document.querySelectorAll('.gs-mode').forEach(x => x.classList.remove('active'));
            m.classList.add('active');
            G.mode = m.dataset.mode;
        });
    });

    // ---------- Team Count Controls ----------
    let teamCount = 2;
    const $teamCountVal = $('teamCountVal');
    const $teamNames = $('teamNames');

    $('teamMinus').addEventListener('click', () => {
        if (teamCount > 2) { teamCount--; $teamCountVal.textContent = teamCount; renderTeamInputs(); }
    });
    $('teamPlus').addEventListener('click', () => {
        if (teamCount < 4) { teamCount++; $teamCountVal.textContent = teamCount; renderTeamInputs(); }
    });

    function renderTeamInputs() {
        $teamNames.innerHTML = '';
        for (let i = 0; i < teamCount; i++) {
            const div = document.createElement('div');
            div.className = 'gs-team-input';
            div.innerHTML = `<span class="gs-team-color" style="background:${TEAM_COLORS[i]}"></span>
                <input class="gs-input" type="text" placeholder="${i + 1}-jamoa nomi" value="${DEFAULT_NAMES[i] || 'Jamoa ' + (i + 1)}">`;
            $teamNames.appendChild(div);
        }
    }

    // Time selector
    document.querySelectorAll('.gs-time-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.gs-time-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            G.timePerQ = parseInt(btn.dataset.time);
        });
    });

    // ---------- Online / Offline Toggle ----------
    const $offlineBtn = $('offlineModeBtn'), $onlineBtn = $('onlineModeBtn');
    const $qrPanel = $('qrPanel'), $setupInputs = document.querySelector('.gs-inputs');

    $offlineBtn.addEventListener('click', () => {
        $offlineBtn.classList.add('active');
        $onlineBtn.classList.remove('active');
        $qrPanel.style.display = 'none';
        $setupInputs.style.display = 'block';
        M.isOnline = false;
    });

    $onlineBtn.addEventListener('click', () => {
        $onlineBtn.classList.add('active');
        $offlineBtn.classList.remove('active');
        $qrPanel.style.display = 'block';
        $setupInputs.style.display = 'none';
        M.isOnline = true;
        initMultiplayer();
    });

    function initMultiplayer() {
        if (M.socket) return; // Already init

        // If opened as a local file, try to connect to localhost:3001
        const socketUrl = window.location.protocol === 'file:' ? 'http://localhost:3001' : window.location.origin;
        M.socket = io(socketUrl);

        M.socket.on('connect', () => {
            M.connected = true;
            console.log("Connected to server!");
            createRoom();
        });

        M.socket.on('connect_error', (err) => {
            console.error("Socket Connection Error:", err);
            $('qrStatus').textContent = "🔴 Serverga ulanib bo'lmadi! 3001 portini tekshiring.";
        });

        M.socket.on('error', (err) => {
            console.error("Socket Error:", err);
            $('qrStatus').textContent = "❌ Xatolik yuz berdi.";
        });

        M.socket.on('player-joined', (data) => {
            M.players = data.players.map(p => ({
                ...p,
                score: 0,
                correct: 0,
                wrong: 0,
                streak: 0,
                maxStreak: 0
            }));
            updatePlayersList();
        });

        M.socket.on('player-left', (data) => {
            M.players = M.players.filter(p => p.id !== data.playerId);
            updatePlayersList();
        });

        M.socket.on('answer-received', (data) => {
            if (!G.timerInterval) return; // Answered after timer stopped
            handleOnlinePlayerAnswer(data);
        });
    }

    function createRoom() {
        $('qrStatus').textContent = "⏳ Xona yaratilmoqda...";
        M.socket.emit('create-room', { mode: G.mode }, (res) => {
            M.roomCode = res.code;
            $('roomCodeDisplay').textContent = M.roomCode;
            $('qrStatus').textContent = "🟢 Xona tayyor! Skanerlang:";

            const joinUrl = res.joinUrl;
            $('roomLinkDisplay').textContent = joinUrl;

            // Generate QR Code via API
            const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(joinUrl)}`;
            $('qrCodeImg').src = qrUrl;
        });
    }

    function updatePlayersList() {
        $('playerCountBadge').textContent = M.players.length;
        $('onlinePlayerCount').textContent = M.players.length;
        $('playersList').innerHTML = M.players.map(p => `
            <div class="gs-player-item">
                <span class="gs-player-avatar">${p.avatar || '👤'}</span>
                <span class="gs-player-name">${p.name}</span>
            </div>
        `).join('');
    }

    // ---------- Lifeline Handlers ----------
    $('ll5050').addEventListener('click', useLifeline5050);
    $('llSkip').addEventListener('click', useLifelineSkip);
    $('llDouble').addEventListener('click', useLifelineDouble);
    $('llHint').addEventListener('click', useLifelineHint);

    function useLifeline5050() {
        if (G.lifelines['5050'] || G.mode !== 'classic') return;
        G.lifelines['5050'] = true;
        $('ll5050').classList.add('used');
        const q = G.shuffledQuestions[G.currentQ];
        const wrongIdxs = [];
        q.opts.forEach((_, i) => { if (i !== q.answer) wrongIdxs.push(i); });
        // Hide 2 random wrong answers
        const toHide = shuffleArray(wrongIdxs).slice(0, 2);
        const opts = $qOptions.querySelectorAll('.game-q-opt');
        toHide.forEach(idx => opts[idx].classList.add('hidden-opt'));
    }

    function useLifelineSkip() {
        if (G.lifelines.skip) return;
        G.lifelines.skip = true;
        $('llSkip').classList.add('used');
        clearInterval(G.timerInterval);
        G.currentQ++;
        G.currentTeamIdx = (G.currentTeamIdx + 1) % G.teams.length;
        showQuestion();
    }

    function useLifelineDouble() {
        if (G.lifelines.double || G.mode !== 'classic') return;
        G.lifelines.double = true;
        $('llDouble').classList.add('used');
        G.doubleActive = true;
    }

    function useLifelineHint() {
        if (G.lifelines.hint || G.mode !== 'classic') return;
        G.lifelines.hint = true;
        $('llHint').classList.add('used');
        const q = G.shuffledQuestions[G.currentQ];
        $hintBox.style.display = 'flex';
        $hintText.textContent = q.hint || "Maslahat mavjud emas";
    }

    // ---------- Start / Reset ----------
    $('startGameBtn').addEventListener('click', startGame);
    $('playAgainBtn').addEventListener('click', resetGame);

    function shuffleArray(arr) {
        const a = [...arr];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    function startGame() {
        if (M.isOnline) {
            if (M.players.length === 0) { alert("Kamida bitta o'yinchi qo'shilishi kerak!"); return; }
            G.teams = M.players; // In online mode, players are the teams
            M.socket.emit('start-game', {
                questions: G.mode === 'match' ? G.cableScenarios : G.shuffledQuestions
            });
            $('onlineBadge').style.display = 'block';
        } else {
            const inputs = $teamNames.querySelectorAll('.gs-input');
            G.teams = [];
            inputs.forEach((inp, i) => {
                G.teams.push({
                    name: inp.value.trim() || DEFAULT_NAMES[i] || 'Jamoa ' + (i + 1),
                    color: TEAM_COLORS[i], score: 0, correct: 0, wrong: 0, streak: 0, maxStreak: 0
                });
            });
            $('onlineBadge').style.display = 'none';
        }

        G.currentTeamIdx = 0; G.currentQ = 0; G.totalCorrect = 0; G.totalWrong = 0;
        G.streak = 0; G.maxStreak = 0; G.doubleActive = false;
        G.lifelines = { '5050': false, skip: false, double: false, hint: false };
        ['ll5050', 'llSkip', 'llDouble', 'llHint'].forEach(id => $(id).classList.remove('used'));

        $setup.style.display = 'none';
        $results.style.display = 'none';
        $play.style.display = 'block';
        $streakBar.style.display = 'none';
        $lifelines.style.display = M.isOnline ? 'none' : '';

        if (G.mode === 'classic') {
            G.shuffledQuestions = shuffleArray(CLASSIC_QUESTIONS).slice(0, 15);
            document.querySelector('.game-question-wrap').style.display = '';
            $cableWrap.style.display = 'none';
            $lifelines.style.display = '';
            renderScoreboard();
            showQuestion();
        } else if (G.mode === 'speed') {
            G.shuffledQuestions = shuffleArray(SPEED_QUESTIONS);
            G.timePerQ = 10;
            document.querySelector('.game-question-wrap').style.display = '';
            $cableWrap.style.display = 'none';
            $lifelines.style.display = 'none';
            renderScoreboard();
            showQuestion();
        } else if (G.mode === 'match') {
            G.cableScenarios = shuffleArray(CABLE_SCENARIOS);
            G.currentCableRound = 0;
            document.querySelector('.game-question-wrap').style.display = 'none';
            $cableWrap.style.display = '';
            $lifelines.style.display = 'none';
            renderScoreboard();
            showCableRound();
        }
    }

    // ---------- Scoreboard ----------
    function renderScoreboard() {
        $scoreboard.innerHTML = G.teams.map((t, i) => `
            <div class="gs-team-score ${i === G.currentTeamIdx ? 'active' : ''}">
                <span class="gs-team-dot" style="background:${t.color}"></span>
                <span class="gs-team-name">${t.name}</span>
                <span class="gs-team-pts" id="teamPts${i}">${t.score}</span>
            </div>
        `).join('');
    }

    function animateScorePop(teamIdx) {
        const el = $('teamPts' + teamIdx);
        if (el) { el.classList.remove('score-pop'); void el.offsetWidth; el.classList.add('score-pop'); }
    }

    // ---------- Streak System ----------
    function updateStreak(correct) {
        if (correct) {
            G.streak++;
            G.teams[G.currentTeamIdx].streak++;
            if (G.streak > G.maxStreak) G.maxStreak = G.streak;
            if (G.teams[G.currentTeamIdx].streak > G.teams[G.currentTeamIdx].maxStreak)
                G.teams[G.currentTeamIdx].maxStreak = G.teams[G.currentTeamIdx].streak;
        } else {
            G.streak = 0;
            G.teams[G.currentTeamIdx].streak = 0;
        }

        if (G.streak >= 2) {
            $streakBar.style.display = 'flex';
            $streakText.textContent = `${G.streak}x Streak!`;
            $streakMult.textContent = `x${getStreakMultiplier()}`;
        } else {
            $streakBar.style.display = 'none';
        }
    }

    function getStreakMultiplier() {
        if (G.streak >= 5) return 3;
        if (G.streak >= 3) return 2;
        return 1;
    }

    // ===================== CLASSIC / SPEED MODE =====================
    function showQuestion() {
        if (G.currentQ >= G.shuffledQuestions.length) { endGame(); return; }

        const q = G.shuffledQuestions[G.currentQ];
        const team = G.teams[G.currentTeamIdx];
        G.doubleActive = false;
        $hintBox.style.display = 'none';

        $qNum.textContent = `${G.currentQ + 1} / ${G.shuffledQuestions.length}`;
        $qTeam.textContent = `${team.name} navbati`;
        $qTeam.style.borderColor = team.color;
        $qTeam.style.color = team.color;
        $qTeam.style.background = team.color + '15';
        $qProgressBar.style.width = `${(G.currentQ / G.shuffledQuestions.length) * 100}%`;

        if (G.mode === 'classic') {
            $qCat.textContent = q.cat || '📡 Tarmoq';
            $qCat.style.display = '';
            // Difficulty badge
            const diffMap = { easy: ['Oson', 'diff-easy'], medium: ["O'rta", 'diff-medium'], hard: ['Qiyin', 'diff-hard'] };
            const d = diffMap[q.diff || 'easy'];
            $qDiff.innerHTML = `<span class="diff-badge ${d[1]}">${d[0]}</span>`;
            $qDiff.style.display = '';

            $qText.textContent = q.q;
            const letters = ['A', 'B', 'C', 'D'];
            $qOptions.className = 'game-q-options';
            $qOptions.innerHTML = q.opts.map((opt, i) => `
                <div class="game-q-opt" data-idx="${i}">
                    <span class="opt-letter">${letters[i]}</span>
                    <span>${opt}</span>
                </div>
            `).join('');
            $qOptions.querySelectorAll('.game-q-opt').forEach(el => {
                el.addEventListener('click', () => handleClassicAnswer(parseInt(el.dataset.idx)));
            });
        } else {
            // Speed mode — True/False
            $qCat.style.display = 'none';
            $qDiff.style.display = 'none';
            $qText.textContent = q.q;
            $qOptions.className = 'game-q-options tf-mode';
            $qOptions.innerHTML = `
                <div class="game-q-opt tf-opt tf-true" data-val="true">✅ To'g'ri</div>
                <div class="game-q-opt tf-opt tf-false" data-val="false">❌ Noto'g'ri</div>
            `;
            $qOptions.querySelectorAll('.game-q-opt').forEach(el => {
                el.addEventListener('click', () => handleSpeedAnswer(el.dataset.val === 'true'));
            });
        }

        startTimer();
        renderScoreboard();

        if (M.isOnline) {
            // Signal all players to show question
            const playerQ = {
                qIndex: G.currentQ,
                total: G.shuffledQuestions.length,
                text: q.q,
                options: q.opts,
                cat: q.cat,
                diff: q.diff,
                type: G.mode,
                timePerQ: G.timePerQ
            };
            M.socket.emit('show-question', playerQ);
            M.players.forEach(p => p.answered = false);
            $qTeam.textContent = "Barcha o'yinchilar";
        }

        const card = $('qCard');
        card.style.animation = 'none'; void card.offsetHeight; card.style.animation = 'cardIn .4s ease';
    }

    // ---------- Timer ----------
    function startTimer() {
        clearInterval(G.timerInterval);
        G.timeLeft = G.timePerQ;
        $timerVal.textContent = G.timeLeft;
        $timerRing.classList.remove('timer-danger');
        const circ = 2 * Math.PI * 54;
        $timerCircle.style.strokeDashoffset = '0';

        G.timerInterval = setInterval(() => {
            G.timeLeft--;
            $timerVal.textContent = G.timeLeft;
            $timerCircle.style.strokeDashoffset = (circ * (1 - G.timeLeft / G.timePerQ)).toString();
            if (G.timeLeft <= 5) $timerRing.classList.add('timer-danger');
            if (G.timeLeft <= 0) { clearInterval(G.timerInterval); handleTimeout(); }
        }, 1000);
    }

    // ---------- Classic Answer ----------
    function handleClassicAnswer(idx) {
        clearInterval(G.timerInterval);
        const q = G.shuffledQuestions[G.currentQ];
        const opts = $qOptions.querySelectorAll('.game-q-opt');
        opts.forEach(o => o.classList.add('disabled'));
        opts[q.answer].classList.add('correct');

        if (idx === q.answer) {
            const bonus = Math.max(0, G.timeLeft);
            const diffBonus = q.diff === 'hard' ? 15 : q.diff === 'medium' ? 10 : 5;
            let points = diffBonus + bonus;
            const mult = getStreakMultiplier();
            if (G.doubleActive) points *= 2;
            points *= mult;
            G.teams[G.currentTeamIdx].score += points;
            G.teams[G.currentTeamIdx].correct++;
            G.totalCorrect++;
            updateStreak(true);
            spawnConfetti(40);
            animateScorePop(G.currentTeamIdx);
            let desc = `+${points} ball`;
            if (mult > 1) desc += ` (${mult}x streak)`;
            if (G.doubleActive) desc += ' (x2!)';
            showFeedback(true, desc);
        } else {
            opts[idx].classList.add('wrong');
            G.teams[G.currentTeamIdx].wrong++;
            G.totalWrong++;
            updateStreak(false);
            showFeedback(false, `To'g'ri: ${q.opts[q.answer]}`);
        }
    }

    // ---------- Speed Answer ----------
    function handleSpeedAnswer(val) {
        clearInterval(G.timerInterval);
        const q = G.shuffledQuestions[G.currentQ];
        const opts = $qOptions.querySelectorAll('.game-q-opt');
        opts.forEach(o => o.classList.add('disabled'));

        const correct = (val === q.answer);
        if (correct) {
            const points = 10 + Math.max(0, G.timeLeft) * 2;
            G.teams[G.currentTeamIdx].score += points;
            G.teams[G.currentTeamIdx].correct++;
            G.totalCorrect++;
            updateStreak(true);
            spawnConfetti(25);
            animateScorePop(G.currentTeamIdx);
            // Highlight correct button
            opts.forEach(o => { if ((o.dataset.val === 'true') === q.answer) o.classList.add('correct'); });
            showFeedback(true, `+${points} ball`);
        } else {
            G.teams[G.currentTeamIdx].wrong++;
            G.totalWrong++;
            updateStreak(false);
            opts.forEach(o => {
                if ((o.dataset.val === 'true') === q.answer) o.classList.add('correct');
                else o.classList.add('wrong');
            });
            showFeedback(false, `Javob: ${q.answer ? "To'g'ri" : "Noto'g'ri"}`);
        }
    }

    // ---------- Timeout ----------
    function handleTimeout() {
        if (G.mode === 'match') {
            handleCableTimeout();
            return;
        }
        const q = G.shuffledQuestions[G.currentQ];
        const opts = $qOptions.querySelectorAll('.game-q-opt');
        opts.forEach(o => o.classList.add('disabled'));

        if (G.mode === 'classic') {
            opts[q.answer].classList.add('correct');
            showFeedback(false, `Vaqt tugadi! Javob: ${q.opts[q.answer]}`);
        } else {
            opts.forEach(o => { if ((o.dataset.val === 'true') === q.answer) o.classList.add('correct'); });
            showFeedback(false, `Vaqt tugadi! Javob: ${q.answer ? "To'g'ri" : "Noto'g'ri"}`);
        }

        G.teams[G.currentTeamIdx].wrong++;
        G.totalWrong++;
        updateStreak(false);

        if (M.isOnline) {
            // Tell everyone they timed out
            M.players.forEach(p => {
                if (!p.answered) {
                    M.socket.emit('answer-result', {
                        playerId: p.id,
                        correct: false,
                        points: 0,
                        correctAnswer: G.mode === 'speed' ? (q.answer ? "To'g'ri" : "Noto'g'ri") : q.opts[q.answer]
                    });
                }
            });
        }
    }

    function handleOnlinePlayerAnswer(data) {
        const player = M.players.find(p => p.id === data.playerId);
        if (!player || player.answered) return;
        player.answered = true;

        const q = G.shuffledQuestions[G.currentQ];
        let isCorrect = false;

        if (G.mode === 'speed') {
            isCorrect = (data.answer === String(q.answer));
        } else if (G.mode === 'classic') {
            isCorrect = (parseInt(data.answer) === q.answer);
        }

        let pts = 0;
        if (isCorrect) {
            const bonus = Math.max(0, data.timeLeft);
            pts = 15 + bonus;
            player.score += pts;
            player.correct++;
            player.streak++;
        } else {
            player.wrong++;
            player.streak = 0;
        }

        // Send confirmation back to player
        M.socket.emit('answer-result', {
            playerId: data.playerId,
            correct: isCorrect,
            points: pts,
            correctAnswer: isCorrect ? null : (G.mode === 'speed' ? (q.answer ? "To'g'ri" : "Noto'g'ri") : q.opts[q.answer])
        });

        renderScoreboard();

        // If everyone answered, stop timer and show results
        if (M.players.every(p => p.answered)) {
            clearInterval(G.timerInterval);
            const totalCorrect = M.players.filter(p => p.correct > player.correct - (isCorrect ? 1 : 0) || (p.correct === player.correct && isCorrect)).length; // Simplified
            showFeedback(true, "Barcha javob berdi!");
        }
    }

    // ===================== CABLE MATCH MODE =====================
    function showCableRound() {
        if (G.currentCableRound >= G.cableScenarios.length) { endGame(); return; }
        const sc = G.cableScenarios[G.currentCableRound];
        const team = G.teams[G.currentTeamIdx];

        $('cmRound').textContent = `${G.currentCableRound + 1} / ${G.cableScenarios.length}`;
        $('cmDevLeft').querySelector('.cm-dev-icon').textContent = sc.icon1;
        $('cmDevLeft').querySelector('.cm-dev-name').textContent = sc.dev1.replace(/^[^\s]+\s/, '');
        $('cmDevRight').querySelector('.cm-dev-icon').textContent = sc.icon2;
        $('cmDevRight').querySelector('.cm-dev-name').textContent = sc.dev2.replace(/^[^\s]+\s/, '');

        const choices = $('cmChoices');
        choices.innerHTML = shuffleArray(CABLE_CHOICES).map(c => `
            <div class="cm-cable-opt" data-cable="${c.name}">
                <span class="cm-cable-dot" style="background:${c.color}"></span>
                <span class="cm-cable-name">${c.name}</span>
            </div>
        `).join('');

        choices.querySelectorAll('.cm-cable-opt').forEach(el => {
            el.addEventListener('click', () => handleCableAnswer(el.dataset.cable));
        });

        // Update team display
        $scoreboard.querySelectorAll('.gs-team-score').forEach((s, i) => {
            s.classList.toggle('active', i === G.currentTeamIdx);
        });

        startTimer();
        renderScoreboard();

        // Re-animate
        const scEl = $('cmScenario');
        scEl.style.animation = 'none'; void scEl.offsetWidth; scEl.style.animation = 'cardIn .4s ease';
    }

    function handleCableAnswer(cable) {
        clearInterval(G.timerInterval);
        const sc = G.cableScenarios[G.currentCableRound];
        const opts = $('cmChoices').querySelectorAll('.cm-cable-opt');
        opts.forEach(o => o.classList.add('disabled'));

        // Highlight correct
        opts.forEach(o => { if (o.dataset.cable === sc.answer) o.classList.add('correct'); });

        if (cable === sc.answer) {
            const points = 15 + Math.max(0, G.timeLeft);
            G.teams[G.currentTeamIdx].score += points;
            G.teams[G.currentTeamIdx].correct++;
            G.totalCorrect++;
            updateStreak(true);
            spawnConfetti(35);
            animateScorePop(G.currentTeamIdx);
            showFeedback(true, `+${points} ball — ${sc.answer}!`);
        } else {
            opts.forEach(o => { if (o.dataset.cable === cable) o.classList.add('wrong'); });
            G.teams[G.currentTeamIdx].wrong++;
            G.totalWrong++;
            updateStreak(false);
            showFeedback(false, `To'g'ri: ${sc.answer}`);
        }
    }

    function handleCableTimeout() {
        const sc = G.cableScenarios[G.currentCableRound];
        const opts = $('cmChoices').querySelectorAll('.cm-cable-opt');
        opts.forEach(o => { o.classList.add('disabled'); if (o.dataset.cable === sc.answer) o.classList.add('correct'); });
        G.teams[G.currentTeamIdx].wrong++;
        G.totalWrong++;
        updateStreak(false);
        showFeedback(false, `Vaqt tugadi! Javob: ${sc.answer}`);
    }

    // ===================== FEEDBACK =====================
    function showFeedback(isCorrect, desc) {
        $gfIcon.textContent = isCorrect ? '✅' : '❌';
        $gfTitle.textContent = isCorrect ? "To'g'ri!" : "Noto'g'ri!";
        $gfTitle.style.color = isCorrect ? 'var(--green)' : 'var(--red)';
        $gfDesc.textContent = desc;

        if (isCorrect && G.streak >= 2) {
            $gfStreak.style.display = '';
            $gfStreakVal.textContent = G.streak;
        } else {
            $gfStreak.style.display = 'none';
        }

        $feedback.style.display = 'flex';

        setTimeout(() => {
            $feedback.style.display = 'none';
            if (G.mode === 'match') {
                G.currentCableRound++;
                G.currentTeamIdx = (G.currentTeamIdx + 1) % G.teams.length;
                showCableRound();
            } else {
                G.currentQ++;
                G.currentTeamIdx = (G.currentTeamIdx + 1) % G.teams.length;
                showQuestion();
            }
        }, 1800);
    }

    // ===================== END GAME =====================
    function endGame() {
        clearInterval(G.timerInterval);
        $play.style.display = 'none';
        $results.style.display = 'block';
        spawnConfetti(150);

        if (M.isOnline) {
            M.socket.emit('end-game', { results: M.players });
        }

        const sorted = [...G.teams].sort((a, b) => b.score - a.score);
        const winner = sorted[0];
        $grTitle.textContent = `${winner.name} g'olib! 🏆`;
        $grSubtitle.textContent = `${winner.score} ball bilan birinchi o'rin egasi!`;

        const medals = ['🥇', '🥈', '🥉', '🏅'];
        $grPodium.innerHTML = sorted.map((t, i) => `
            <div class="gr-podium-item">
                <div class="gr-podium-rank">${medals[i] || '🏅'}</div>
                <div class="gr-podium-name" style="color:${t.color}">${t.name}</div>
                <div class="gr-podium-score">${t.score}</div>
            </div>
        `).join('');

        // Detailed per-team stats
        $grDetailStats.innerHTML = sorted.map(t => `
            <div class="gr-team-detail">
                <h4><span class="gr-team-detail-dot" style="background:${t.color}"></span>${t.name}</h4>
                <div class="gr-detail-row"><span>To'g'ri javoblar</span><span>${t.correct}</span></div>
                <div class="gr-detail-row"><span>Noto'g'ri javoblar</span><span>${t.wrong}</span></div>
                <div class="gr-detail-row"><span>Eng uzun streak</span><span>🔥 ${t.maxStreak}</span></div>
                <div class="gr-detail-row"><span>Aniqlik</span><span>${t.correct + t.wrong > 0 ? Math.round(t.correct / (t.correct + t.wrong) * 100) : 0}%</span></div>
            </div>
        `).join('');

        const totalQ = G.mode === 'match' ? G.cableScenarios.length : G.shuffledQuestions.length;
        const modeName = G.mode === 'classic' ? '🧠 Klassik' : G.mode === 'speed' ? '⚡ Tezkor' : '🔗 Kabel';
        $grStats.innerHTML = `
            <div class="gr-stat"><span>${modeName}</span><small>O'yin rejimi</small></div>
            <div class="gr-stat"><span>${totalQ}</span><small>Jami savollar</small></div>
            <div class="gr-stat"><span>${G.totalCorrect}</span><small>To'g'ri</small></div>
            <div class="gr-stat"><span>${G.totalWrong}</span><small>Noto'g'ri</small></div>
            <div class="gr-stat"><span>${Math.round((G.totalCorrect / Math.max(1, totalQ)) * 100)}%</span><small>Umumiy natija</small></div>
            <div class="gr-stat"><span>🔥 ${G.maxStreak}</span><small>Max Streak</small></div>
        `;
    }

    function resetGame() {
        $results.style.display = 'none';
        $play.style.display = 'none';
        $setup.style.display = 'block';
        clearInterval(G.timerInterval);
        G.streak = 0;
        $streakBar.style.display = 'none';
        confetti = [];
    }

});
