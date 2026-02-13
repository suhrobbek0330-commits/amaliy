const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const os = require('os');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

const PORT = 3001;

// Serve static files
app.use(express.static(path.join(__dirname)));

// ---- Game Rooms ----
const rooms = new Map();

function generateRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 5; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return code;
}

io.on('connection', (socket) => {
    console.log(`✅ Connected: ${socket.id}`);

    // ---- HOST creates a room ----
    socket.on('create-room', (data, callback) => {
        const code = generateRoomCode();
        rooms.set(code, {
            hostId: socket.id,
            players: [],
            mode: data.mode || 'classic',
            timePerQ: data.timePerQ || 20,
            started: false,
            questions: [],
            currentQ: 0
        });
        const ip = getLocalIP();
        const joinUrl = `http://${ip}:${PORT}/player.html?room=${code}`;

        socket.join(code);
        socket.roomCode = code;
        socket.isHost = true;
        console.log(`🏠 Room created: ${code} by ${socket.id}`);
        callback({ code, joinUrl });
    });

    // ---- PLAYER joins a room ----
    socket.on('join-room', (data, callback) => {
        const code = (data.code || '').toUpperCase().trim();
        const room = rooms.get(code);
        if (!room) return callback({ error: 'Xona topilmadi!' });
        if (room.started) return callback({ error: "O'yin allaqachon boshlangan!" });
        if (room.players.length >= 30) return callback({ error: 'Xona to\'la!' });

        const player = {
            id: socket.id,
            name: data.name || 'O\'yinchi',
            avatar: data.avatar || '👤',
            score: 0,
            correct: 0,
            wrong: 0,
            streak: 0,
            maxStreak: 0,
            answered: false
        };
        room.players.push(player);
        socket.join(code);
        socket.roomCode = code;
        socket.isHost = false;
        socket.playerName = data.name;

        console.log(`👤 ${data.name} joined room ${code} (${room.players.length} players)`);

        // Notify host
        io.to(room.hostId).emit('player-joined', {
            players: room.players.map(p => ({ name: p.name, avatar: p.avatar, id: p.id }))
        });

        callback({ success: true, playerCount: room.players.length });
    });

    // ---- HOST starts game ----
    socket.on('start-game', (data) => {
        const room = rooms.get(socket.roomCode);
        if (!room || room.hostId !== socket.id) return;
        room.started = true;
        room.questions = data.questions || [];
        room.currentQ = 0;

        // Tell all players game started
        io.to(socket.roomCode).emit('game-started', {
            mode: room.mode,
            totalQuestions: room.questions.length,
            playerCount: room.players.length
        });
    });

    // ---- HOST shows a question ----
    socket.on('show-question', (data) => {
        const room = rooms.get(socket.roomCode);
        if (!room || room.hostId !== socket.id) return;
        room.currentQ = data.qIndex;
        // Reset answered flag
        room.players.forEach(p => p.answered = false);

        // Send question to all players (without correct answer!)
        const playerQ = { ...data };
        delete playerQ.answer;
        io.to(socket.roomCode).emit('question', playerQ);
    });

    // ---- PLAYER answers ----
    socket.on('player-answer', (data) => {
        const room = rooms.get(socket.roomCode);
        if (!room) return;
        const player = room.players.find(p => p.id === socket.id);
        if (!player || player.answered) return;
        player.answered = true;

        // Send to host for processing
        io.to(room.hostId).emit('answer-received', {
            playerId: socket.id,
            playerName: player.name,
            answer: data.answer,
            timeLeft: data.timeLeft
        });
    });

    // ---- HOST sends answer result to player ----
    socket.on('answer-result', (data) => {
        const room = rooms.get(socket.roomCode);
        if (!room || room.hostId !== socket.id) return;

        const player = room.players.find(p => p.id === data.playerId);
        if (player) {
            if (data.correct) {
                player.score += data.points;
                player.correct++;
                player.streak++;
                if (player.streak > player.maxStreak) player.maxStreak = player.streak;
            } else {
                player.wrong++;
                player.streak = 0;
            }
        }

        // Send result to the specific player
        io.to(data.playerId).emit('your-result', {
            correct: data.correct,
            points: data.points || 0,
            correctAnswer: data.correctAnswer,
            score: player ? player.score : 0,
            streak: player ? player.streak : 0
        });
    });

    // ---- HOST sends leaderboard update ----
    socket.on('update-leaderboard', () => {
        const room = rooms.get(socket.roomCode);
        if (!room) return;
        const lb = room.players
            .map(p => ({ name: p.name, avatar: p.avatar, score: p.score, streak: p.streak }))
            .sort((a, b) => b.score - a.score);
        io.to(socket.roomCode).emit('leaderboard', { players: lb });
    });

    // ---- HOST ends game ----
    socket.on('end-game', (data) => {
        const room = rooms.get(socket.roomCode);
        if (!room || room.hostId !== socket.id) return;

        const results = room.players
            .map(p => ({ name: p.name, avatar: p.avatar, score: p.score, correct: p.correct, wrong: p.wrong, maxStreak: p.maxStreak }))
            .sort((a, b) => b.score - a.score);

        io.to(socket.roomCode).emit('game-over', { results });
    });

    // ---- Disconnect ----
    socket.on('disconnect', () => {
        console.log(`❌ Disconnected: ${socket.id}`);
        if (socket.roomCode) {
            const room = rooms.get(socket.roomCode);
            if (!room) return;

            if (socket.isHost) {
                // Host left — close room
                io.to(socket.roomCode).emit('room-closed');
                rooms.delete(socket.roomCode);
                console.log(`🗑 Room ${socket.roomCode} closed (host left)`);
            } else {
                // Player left
                room.players = room.players.filter(p => p.id !== socket.id);
                io.to(room.hostId).emit('player-left', {
                    playerId: socket.id,
                    players: room.players.map(p => ({ name: p.name, avatar: p.avatar, id: p.id }))
                });
            }
        }
    });
});

// ---- Get local IP ----
function getLocalIP() {
    const nets = os.networkInterfaces();
    for (const iface of Object.values(nets)) {
        for (const cfg of iface) {
            if (cfg.family === 'IPv4' && !cfg.internal) return cfg.address;
        }
    }
    return 'localhost';
}

server.listen(PORT, '0.0.0.0', () => {
    const ip = getLocalIP();
    console.log(`\n🚀 Server running!`);
    console.log(`   Local:   http://localhost:${PORT}`);
    console.log(`   Network: http://${ip}:${PORT}`);
    console.log(`\n📱 Players join: http://${ip}:${PORT}/player.html`);
    console.log('');
});
