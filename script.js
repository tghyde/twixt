const PLAYER_BLUE = 'blue';
const PLAYER_RED = 'red';
const KNIGHT_MOVES = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1]
];

class TwixtGame {
    constructor(size) {
        this.size = size;
        this.pegs = {}; // "r,c" -> player
        this.bridges = []; // Array of {p1: [r1,c1], p2: [r2,c2], player}
        this.currentPlayer = PLAYER_BLUE;
        this.winner = null;
        this.selectedDot = null;
        this.removedCorners = [
            [0, 0], [0, size - 1],
            [size - 1, 0], [size - 1, size - 1]
        ];
    }

    isCorner(r, c) {
        return this.removedCorners.some(corner => corner[0] === r && corner[1] === c);
    }

    isValidDot(r, c) {
        return r >= 0 && r < this.size && c >= 0 && c < this.size && !this.isCorner(r, c);
    }

    isGoalDot(r, c, player) {
        if (player === PLAYER_BLUE) {
            return r === 0 || r === this.size - 1;
        } else {
            return c === 0 || c === this.size - 1;
        }
    }

    isOpponentGoal(r, c, player) {
        const opponent = player === PLAYER_BLUE ? PLAYER_RED : PLAYER_BLUE;
        return this.isGoalDot(r, c, opponent);
    }

    canSelectFirstDot(r, c) {
        if (this.winner) return false;
        if (!this.isValidDot(r, c)) return false;
        
        const occupant = this.pegs[`${r},${c}`];
        if (occupant && occupant !== this.currentPlayer) return false;
        if (this.isOpponentGoal(r, c, this.currentPlayer)) return false;
        
        return true;
    }

    getPossibleSecondDots(r, c) {
        const possible = [];
        for (const [dr, dc] of KNIGHT_MOVES) {
            const nr = r + dr;
            const nc = c + dc;
            if (this.isValidDot(nr, nc)) {
                const occupant = this.pegs[`${nr},${nc}`];
                if (!occupant || occupant === this.currentPlayer) {
                    if (!this.isOpponentGoal(nr, nc, this.currentPlayer)) {
                        // Check if a bridge already exists between these two points
                        const alreadyHasBridge = this.bridges.some(b => 
                            (b.p1[0] === r && b.p1[1] === c && b.p2[0] === nr && b.p2[1] === nc) ||
                            (b.p1[0] === nr && b.p1[1] === nc && b.p2[0] === r && b.p2[1] === c)
                        );
                        
                        if (!alreadyHasBridge && !this.isBridgeBlocked([r, c], [nr, nc])) {
                            possible.push([nr, nc]);
                        }
                    }
                }
            }
        }
        return possible;
    }

    isBridgeBlocked(p1, q1) {
        for (const bridge of this.bridges) {
            if (this.doIntersect(p1, q1, bridge.p1, bridge.p2)) {
                return true;
            }
        }
        return false;
    }

    // Geometry helpers for intersection
    onSegment(p, q, r) {
        return q[0] <= Math.max(p[0], r[0]) && q[0] >= Math.min(p[0], r[0]) &&
               q[1] <= Math.max(p[1], r[1]) && q[1] >= Math.min(p[1], r[1]);
    }

    orientation(p, q, r) {
        const val = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
        if (val === 0) return 0;
        return (val > 0) ? 1 : 2;
    }

    doIntersect(p1, q1, p2, q2) {
        // Bridges sharing an endpoint do not intersect
        if ((p1[0] === p2[0] && p1[1] === p2[1]) || (p1[0] === q2[0] && p1[1] === q2[1]) ||
            (q1[0] === p2[0] && q1[1] === p2[1]) || (q1[0] === q2[0] && q1[1] === q2[1])) {
            return false;
        }

        const o1 = this.orientation(p1, q1, p2);
        const o2 = this.orientation(p1, q1, q2);
        const o3 = this.orientation(p2, q2, p1);
        const o4 = this.orientation(p2, q2, q1);

        if (o1 !== o2 && o3 !== o4) return true;

        if (o1 === 0 && this.onSegment(p1, p2, q1)) return true;
        if (o2 === 0 && this.onSegment(p1, q2, q1)) return true;
        if (o3 === 0 && this.onSegment(p2, p1, q2)) return true;
        if (o4 === 0 && this.onSegment(p2, q1, q2)) return true;

        return false;
    }

    placeBridge(p1, p2) {
        this.pegs[`${p1[0]},${p1[1]}`] = this.currentPlayer;
        this.pegs[`${p2[0]},${p2[1]}`] = this.currentPlayer;
        this.bridges.push({ p1, p2, player: this.currentPlayer });
        
        if (this.checkWin(this.currentPlayer)) {
            this.winner = this.currentPlayer;
        } else {
            this.currentPlayer = (this.currentPlayer === PLAYER_BLUE) ? PLAYER_RED : PLAYER_BLUE;
        }
        this.selectedDot = null;
    }

    checkWin(player) {
        const startNodes = [];
        const visited = new Set();
        
        // Find all pegs of the player on their starting goal line
        for (const [coord, p] of Object.entries(this.pegs)) {
            if (p !== player) continue;
            const [r, c] = coord.split(',').map(Number);
            if (player === PLAYER_BLUE && r === 0) startNodes.push([r, c]);
            if (player === PLAYER_RED && c === 0) startNodes.push([r, c]);
        }

        if (startNodes.length === 0) return false;

        const queue = [...startNodes];
        for (const node of queue) visited.add(`${node[0]},${node[1]}`);

        let head = 0;
        while (head < queue.length) {
            const [currR, currC] = queue[head++];
            
            // Win condition reached?
            if (player === PLAYER_BLUE && currR === this.size - 1) return true;
            if (player === PLAYER_RED && currC === this.size - 1) return true;

            // Follow bridges
            for (const bridge of this.bridges) {
                if (bridge.player !== player) continue;
                let next = null;
                if (bridge.p1[0] === currR && bridge.p1[1] === currC) next = bridge.p2;
                else if (bridge.p2[0] === currR && bridge.p2[1] === currC) next = bridge.p1;

                if (next && !visited.has(`${next[0]},${next[1]}`)) {
                    visited.add(`${next[0]},${next[1]}`);
                    queue.push(next);
                }
            }
        }
        return false;
    }
}

// Retro Music Synthesizer
class RetroMusic {
    constructor() {
        this.audioCtx = null;
        this.gainNode = null;
        this.isPlaying = false;
        // Expanded melody (C major-ish arpeggio with some rhythm)
        this.melody = [
            261.63, 329.63, 392.00, 523.25, 392.00, 329.63,
            261.63, 329.63, 392.00, 523.25, 587.33, 523.25,
            392.00, 329.63, 261.63, 196.00
        ]; 
        this.currentNote = 0;
    }

    init() {
        if (this.audioCtx) return;
        this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        this.gainNode = this.audioCtx.createGain();
        this.gainNode.connect(this.audioCtx.destination);
        this.gainNode.gain.setValueAtTime(0, this.audioCtx.currentTime);
    }

    start() {
        this.init();
        if (this.isPlaying) return;
        this.isPlaying = true;
        
        this.gainNode.gain.cancelScheduledValues(this.audioCtx.currentTime);
        this.gainNode.gain.linearRampToValueAtTime(0.08, this.audioCtx.currentTime + 1);
        this.playLoop();
    }

    playLoop() {
        if (!this.isPlaying) return;

        const osc = this.audioCtx.createOscillator();
        const noteGain = this.audioCtx.createGain();
        
        osc.type = (this.currentNote % 4 === 0) ? 'square' : 'triangle';
        osc.frequency.setValueAtTime(this.melody[this.currentNote], this.audioCtx.currentTime);
        
        noteGain.gain.setValueAtTime(0.08, this.audioCtx.currentTime);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, this.audioCtx.currentTime + 0.12);
        
        osc.connect(noteGain);
        noteGain.connect(this.gainNode);
        
        osc.start();
        osc.stop(this.audioCtx.currentTime + 0.15);
        
        this.currentNote = (this.currentNote + 1) % this.melody.length;
        
        const delay = (this.currentNote % 2 === 0) ? 180 : 220;
        this.loopTimeout = setTimeout(() => this.playLoop(), delay);
    }

    fadeOut() {
        if (!this.isPlaying) return;
        this.isPlaying = false;
        clearTimeout(this.loopTimeout);
        
        if (this.gainNode && this.audioCtx) {
            this.gainNode.gain.cancelScheduledValues(this.audioCtx.currentTime);
            this.gainNode.gain.linearRampToValueAtTime(0, this.audioCtx.currentTime + 1.5);
            const currentCtx = this.audioCtx;
            setTimeout(() => {
                if (!this.isPlaying) {
                    currentCtx.close();
                    if (this.audioCtx === currentCtx) this.audioCtx = null;
                }
            }, 1600);
        }
    }
}

const music = new RetroMusic();

// UI Controller
let game = null;
const svg = document.getElementById('game-board');
const panel = document.getElementById('game-panel');
const winSound = document.getElementById('win-sound');

const DOT_SPACING = 30;
const MARGIN = 40;

function showSetupScreen() {
    document.getElementById('setup-screen').classList.remove('hidden');
    document.getElementById('game-screen').classList.add('hidden');
    document.body.className = '';
    document.body.style.backgroundImage = '';
    
    // Reset music note index
    music.currentNote = 0;

    // Start music on first click if setup is active
    const startMusicHandler = () => {
        if (!game) {
            music.start();
        }
        document.removeEventListener('click', startMusicHandler);
    };
    document.addEventListener('click', startMusicHandler);
}

function startGame(size) {
    // Immediate fade out
    music.fadeOut();
    game = new TwixtGame(size);
    document.getElementById('setup-screen').classList.add('hidden');
    document.getElementById('game-screen').classList.remove('hidden');
    renderBoard();
    updateUI();
}

function resetGame() {
    game = null;
    showSetupScreen();
}

// Initialize
window.onload = showSetupScreen;

function playWinSound() {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const notes = [
        { freq: 523.25, time: 0 },   // C5
        { freq: 659.25, time: 0.1 }, // E5
        { freq: 783.99, time: 0.2 }, // G5
        { freq: 1046.50, time: 0.4 } // C6
    ];

    notes.forEach(note => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(note.freq, audioCtx.currentTime + note.time);
        
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime + note.time);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + note.time + 0.5);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc.start(audioCtx.currentTime + note.time);
        osc.stop(audioCtx.currentTime + note.time + 0.5);
    });
}

function updateUI() {
    if (game.winner) {
        panel.className = `panel turn-${game.winner}`;
        document.body.className = `win-${game.winner}`;
        playWinSound();
    } else {
        panel.className = `panel turn-${game.currentPlayer}`;
        document.body.className = `turn-${game.currentPlayer}`;
    }
}

function renderBoard() {
    svg.innerHTML = '';
    const boardSizePx = (game.size - 1) * DOT_SPACING + 2 * MARGIN;
    svg.setAttribute('width', boardSizePx);
    svg.setAttribute('height', boardSizePx);

    // Draw goal lines
    const drawLine = (x1, y1, x2, y2, colorClass) => {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', x1);
        line.setAttribute('y1', y1);
        line.setAttribute('x2', x2);
        line.setAttribute('y2', y2);
        line.setAttribute('class', `goal-line ${colorClass}`);
        svg.appendChild(line);
    };

    const start = MARGIN;
    const end = MARGIN + (game.size - 1) * DOT_SPACING;

    // Blue goals: top and bottom
    drawLine(start + DOT_SPACING, start, end - DOT_SPACING, start, 'blue');
    drawLine(start + DOT_SPACING, end, end - DOT_SPACING, end, 'blue');
    // Red goals: left and right
    drawLine(start, start + DOT_SPACING, start, end - DOT_SPACING, 'red');
    drawLine(end, start + DOT_SPACING, end, end - DOT_SPACING, 'red');

    // Draw bridges
    for (const bridge of game.bridges) {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', MARGIN + bridge.p1[1] * DOT_SPACING);
        line.setAttribute('y1', MARGIN + bridge.p1[0] * DOT_SPACING);
        line.setAttribute('x2', MARGIN + bridge.p2[1] * DOT_SPACING);
        line.setAttribute('y2', MARGIN + bridge.p2[0] * DOT_SPACING);
        line.setAttribute('class', `bridge ${bridge.player}`);
        svg.appendChild(line);
    }

    // Draw dots
    const highlights = game.selectedDot ? game.getPossibleSecondDots(game.selectedDot[0], game.selectedDot[1]) : [];

    for (let r = 0; r < game.size; r++) {
        for (let c = 0; c < game.size; c++) {
            if (game.isCorner(r, c)) continue;

            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', MARGIN + c * DOT_SPACING);
            circle.setAttribute('cy', MARGIN + r * DOT_SPACING);
            circle.setAttribute('r', 4);
            
            let className = 'dot';
            const occupant = game.pegs[`${r},${c}`];
            if (occupant) className += ` ${occupant}`;
            
            if (game.selectedDot && game.selectedDot[0] === r && game.selectedDot[1] === c) {
                className += ' selected';
            } else if (highlights.some(h => h[0] === r && h[1] === c)) {
                className += ` highlight ${game.currentPlayer}`;
            }
            
            circle.setAttribute('class', className);
            circle.onclick = () => handleDotClick(r, c);
            svg.appendChild(circle);
        }
    }
}

function handleDotClick(r, c) {
    if (game.winner) return;

    if (game.selectedDot) {
        const [sr, sc] = game.selectedDot;
        if (sr === r && sc === c) {
            game.selectedDot = null;
        } else {
            const possible = game.getPossibleSecondDots(sr, sc);
            if (possible.some(h => h[0] === r && h[1] === c)) {
                game.placeBridge([sr, sc], [r, c]);
            } else if (game.canSelectFirstDot(r, c)) {
                game.selectedDot = [r, c];
            }
        }
    } else {
        if (game.canSelectFirstDot(r, c)) {
            game.selectedDot = [r, c];
        }
    }
    
    renderBoard();
    updateUI();
}
