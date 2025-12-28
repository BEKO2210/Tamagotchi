// Modern Tamagotchi Game - Main Logic

class TamagotchiGame {
    constructor() {
        this.pet = {
            name: '',
            hunger: 100,
            happiness: 100,
            health: 100,
            energy: 100,
            cleanliness: 100,
            age: 0,
            level: 1,
            xp: 0,
            stage: 'egg', // egg, baby, child, teen, adult
            lastUpdate: Date.now(),
            birthTime: null,
            stats: {
                gamesPlayed: 0,
                mealsFed: 0,
                happinessMoments: 0,
                sleepCycles: 0
            }
        };

        this.achievements = [
            { id: 'first_feed', name: 'Erste Mahlzeit', desc: 'Füttere dein Haustier zum ersten Mal', icon: '🍕', unlocked: false },
            { id: 'first_game', name: 'Spielkamerad', desc: 'Spiele das erste Mini-Spiel', icon: '🎮', unlocked: false },
            { id: 'baby_stage', name: 'Baby-Phase', desc: 'Dein Haustier wird zum Baby', icon: '👶', unlocked: false },
            { id: 'child_stage', name: 'Kindheit', desc: 'Dein Haustier wird zum Kind', icon: '🧒', unlocked: false },
            { id: 'teen_stage', name: 'Teenager', desc: 'Dein Haustier wird zum Teenager', icon: '🧑', unlocked: false },
            { id: 'adult_stage', name: 'Erwachsen', desc: 'Dein Haustier ist erwachsen', icon: '👨', unlocked: false },
            { id: 'level_5', name: 'Level 5', desc: 'Erreiche Level 5', icon: '⭐', unlocked: false },
            { id: 'level_10', name: 'Level 10', desc: 'Erreiche Level 10', icon: '🌟', unlocked: false },
            { id: 'perfect_care', name: 'Perfekte Pflege', desc: 'Alle Werte auf 100%', icon: '💯', unlocked: false },
            { id: 'night_owl', name: 'Nachteule', desc: 'Spiele zwischen 0-6 Uhr', icon: '🦉', unlocked: false },
            { id: 'early_bird', name: 'Frühaufsteher', desc: 'Spiele zwischen 6-8 Uhr', icon: '🐤', unlocked: false },
            { id: 'dedicated', name: 'Hingabe', desc: '10 Tage zusammen', icon: '💝', unlocked: false }
        ];

        this.settings = {
            sound: true,
            notifications: true,
            darkMode: false
        };

        this.gameLoop = null;
        this.notificationTimeout = null;
        this.isSleeping = false;

        this.init();
    }

    init() {
        this.loadGame();
        this.setupEventListeners();
        this.startGameLoop();

        if (!this.pet.birthTime) {
            this.showWelcomeModal();
        } else {
            this.updateDisplay();
        }
    }

    setupEventListeners() {
        // Start Game
        document.getElementById('start-game-btn').addEventListener('click', () => {
            const nameInput = document.getElementById('pet-name-input');
            const name = nameInput.value.trim() || 'Buddy';
            this.startGame(name);
        });

        // Action Buttons
        document.getElementById('feed-btn').addEventListener('click', () => this.feedPet());
        document.getElementById('play-btn').addEventListener('click', () => this.playWithPet());
        document.getElementById('clean-btn').addEventListener('click', () => this.cleanPet());
        document.getElementById('sleep-btn').addEventListener('click', () => this.sleepPet());
        document.getElementById('heal-btn').addEventListener('click', () => this.healPet());
        document.getElementById('stats-btn').addEventListener('click', () => this.showStats());

        // Menu
        document.getElementById('menu-btn').addEventListener('click', () => this.showSettings());

        // Modal Close Buttons
        document.getElementById('close-stats').addEventListener('click', () => this.hideModal('stats-modal'));
        document.getElementById('close-game').addEventListener('click', () => this.hideModal('game-modal'));
        document.getElementById('close-settings').addEventListener('click', () => this.hideModal('settings-modal'));

        // Settings
        document.getElementById('sound-toggle').addEventListener('change', (e) => {
            this.settings.sound = e.target.checked;
            this.saveGame();
        });

        document.getElementById('notifications-toggle').addEventListener('change', (e) => {
            this.settings.notifications = e.target.checked;
            this.saveGame();
        });

        document.getElementById('dark-mode-toggle').addEventListener('change', (e) => {
            this.settings.darkMode = e.target.checked;
            document.body.classList.toggle('dark-mode', e.target.checked);
            this.saveGame();
        });

        document.getElementById('reset-btn').addEventListener('click', () => {
            if (confirm('Bist du sicher? Das Spiel wird komplett zurückgesetzt!')) {
                this.resetGame();
            }
        });

        // Pet Click Interaction
        document.getElementById('pet-sprite').addEventListener('click', () => {
            this.petClick();
        });
    }

    startGame(name) {
        this.pet.name = name;
        this.pet.birthTime = Date.now();
        this.pet.lastUpdate = Date.now();
        this.hideModal('welcome-modal');

        setTimeout(() => {
            this.hatchEgg();
        }, 1000);

        this.saveGame();
    }

    hatchEgg() {
        this.showNotification('🥚 Dein Ei schlüpft!', 'info');
        this.createParticles('🌟', 10);

        setTimeout(() => {
            this.pet.stage = 'baby';
            this.updatePetSprite();
            this.showNotification(`🎉 ${this.pet.name} ist geschlüpft!`, 'success');
            this.unlockAchievement('baby_stage');
            this.saveGame();
        }, 2000);
    }

    feedPet() {
        if (this.pet.hunger >= 95) {
            this.showNotification('😋 Ich bin noch satt!', 'warning');
            return;
        }

        const foods = [
            { name: '🍕 Pizza', hunger: 30, happiness: 10 },
            { name: '🍔 Burger', hunger: 25, happiness: 15 },
            { name: '🍎 Apfel', hunger: 15, happiness: 5, health: 10 },
            { name: '🍰 Kuchen', hunger: 20, happiness: 20, health: -5 },
            { name: '🥗 Salat', hunger: 20, happiness: 5, health: 15 }
        ];

        const food = foods[Math.floor(Math.random() * foods.length)];

        this.pet.hunger = Math.min(100, this.pet.hunger + food.hunger);
        this.pet.happiness = Math.min(100, this.pet.happiness + (food.happiness || 0));

        if (food.health) {
            this.pet.health = Math.max(0, Math.min(100, this.pet.health + food.health));
        }

        this.pet.stats.mealsFed++;
        this.addXP(10);

        this.showNotification(`${food.name} - Lecker!`, 'success');
        this.createParticles(food.name.split(' ')[0], 5);
        this.unlockAchievement('first_feed');

        this.updateDisplay();
        this.saveGame();
    }

    playWithPet() {
        if (this.pet.energy < 20) {
            this.showNotification('😴 Zu müde zum Spielen...', 'warning');
            return;
        }

        this.showMiniGame();
    }

    showMiniGame() {
        const games = [
            { name: '✊✋✌️ Schere-Stein-Papier', type: 'rps' },
            { name: '🔢 Zahlenraten', type: 'guess' },
            { name: '🎯 Reaktionstest', type: 'reaction' }
        ];

        const game = games[Math.floor(Math.random() * games.length)];

        document.getElementById('game-title').textContent = game.name;
        this.showModal('game-modal');

        if (game.type === 'rps') {
            this.playRockPaperScissors();
        } else if (game.type === 'guess') {
            this.playNumberGuess();
        } else if (game.type === 'reaction') {
            this.playReactionGame();
        }

        this.unlockAchievement('first_game');
    }

    playRockPaperScissors() {
        const gameArea = document.getElementById('game-area');
        gameArea.innerHTML = `
            <p class="game-question">Wähle deine Waffe!</p>
            <div>
                <button class="game-btn" data-choice="rock">✊ Stein</button>
                <button class="game-btn" data-choice="paper">✋ Papier</button>
                <button class="game-btn" data-choice="scissors">✌️ Schere</button>
            </div>
            <div id="game-result"></div>
        `;

        const buttons = gameArea.querySelectorAll('.game-btn');
        buttons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const playerChoice = e.target.dataset.choice;
                const choices = ['rock', 'paper', 'scissors'];
                const cpuChoice = choices[Math.floor(Math.random() * 3)];

                const icons = { rock: '✊', paper: '✋', scissors: '✌️' };

                let result = '';
                let won = false;

                if (playerChoice === cpuChoice) {
                    result = 'Unentschieden!';
                } else if (
                    (playerChoice === 'rock' && cpuChoice === 'scissors') ||
                    (playerChoice === 'paper' && cpuChoice === 'rock') ||
                    (playerChoice === 'scissors' && cpuChoice === 'paper')
                ) {
                    result = 'Du gewinnst!';
                    won = true;
                } else {
                    result = 'Ich gewinne!';
                }

                document.getElementById('game-result').innerHTML = `
                    <p>Du: ${icons[playerChoice]} vs ${icons[cpuChoice]} :Ich</p>
                    <p class="game-result ${won ? 'win' : 'lose'}">${result}</p>
                `;

                this.finishGame(won);
            });
        });
    }

    playNumberGuess() {
        const targetNumber = Math.floor(Math.random() * 10) + 1;
        let attempts = 3;

        const gameArea = document.getElementById('game-area');
        gameArea.innerHTML = `
            <p class="game-question">Ich denke an eine Zahl zwischen 1 und 10!</p>
            <p>Du hast ${attempts} Versuche</p>
            <div>
                <input type="number" id="guess-input" min="1" max="10" placeholder="Deine Zahl">
                <button class="game-btn" id="guess-btn">Raten!</button>
            </div>
            <div id="game-result"></div>
        `;

        const guessBtn = document.getElementById('guess-btn');
        const guessInput = document.getElementById('guess-input');

        guessBtn.addEventListener('click', () => {
            const guess = parseInt(guessInput.value);

            if (!guess || guess < 1 || guess > 10) {
                document.getElementById('game-result').innerHTML = '<p class="game-result lose">Bitte eine Zahl zwischen 1 und 10!</p>';
                return;
            }

            attempts--;

            if (guess === targetNumber) {
                document.getElementById('game-result').innerHTML = `<p class="game-result win">🎉 Richtig! Es war die ${targetNumber}!</p>`;
                this.finishGame(true);
            } else if (attempts > 0) {
                const hint = guess < targetNumber ? 'höher' : 'niedriger';
                document.getElementById('game-result').innerHTML = `<p class="game-result lose">Falsch! Die Zahl ist ${hint}. Noch ${attempts} Versuche!</p>`;
                guessInput.value = '';
            } else {
                document.getElementById('game-result').innerHTML = `<p class="game-result lose">Keine Versuche mehr! Es war die ${targetNumber}.</p>`;
                this.finishGame(false);
            }
        });

        guessInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') guessBtn.click();
        });
    }

    playReactionGame() {
        const gameArea = document.getElementById('game-area');
        let startTime;

        gameArea.innerHTML = `
            <p class="game-question">Klicke so schnell wie möglich wenn der Button grün wird!</p>
            <button class="game-btn" id="reaction-btn" style="background: #ef4444; pointer-events: none;">Warte...</button>
            <div id="game-result"></div>
        `;

        const btn = document.getElementById('reaction-btn');
        const delay = Math.random() * 3000 + 1000;

        setTimeout(() => {
            btn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
            btn.textContent = 'JETZT!';
            btn.style.pointerEvents = 'auto';
            startTime = Date.now();

            btn.addEventListener('click', () => {
                const reactionTime = Date.now() - startTime;
                const won = reactionTime < 500;

                document.getElementById('game-result').innerHTML = `
                    <p class="game-result ${won ? 'win' : 'lose'}">
                        ${won ? '🎉 Super schnell!' : '🐌 Nicht schlecht!'}
                    </p>
                    <p>Reaktionszeit: ${reactionTime}ms</p>
                `;

                this.finishGame(won);
            }, { once: true });
        }, delay);
    }

    finishGame(won) {
        this.pet.energy = Math.max(0, this.pet.energy - 15);
        this.pet.stats.gamesPlayed++;

        if (won) {
            this.pet.happiness = Math.min(100, this.pet.happiness + 20);
            this.addXP(30);
            this.createParticles('🌟', 8);
        } else {
            this.pet.happiness = Math.min(100, this.pet.happiness + 10);
            this.addXP(10);
        }

        if (this.pet.happiness === 100) {
            this.pet.stats.happinessMoments++;
        }

        this.updateDisplay();
        this.saveGame();
    }

    cleanPet() {
        if (this.pet.cleanliness >= 95) {
            this.showNotification('✨ Ich bin schon sauber!', 'warning');
            return;
        }

        this.pet.cleanliness = 100;
        this.pet.happiness = Math.min(100, this.pet.happiness + 10);
        this.addXP(5);

        this.showNotification('🛁 Frisch und sauber!', 'success');
        this.createParticles('✨', 8);

        this.updateDisplay();
        this.saveGame();
    }

    sleepPet() {
        if (this.isSleeping) {
            // Wake up
            this.isSleeping = false;
            this.showNotification('☀️ Guten Morgen!', 'success');
            document.getElementById('sleep-btn').querySelector('.btn-text').textContent = 'Schlafen';
            document.getElementById('pet-expression').style.display = 'block';
        } else {
            // Go to sleep
            if (this.pet.energy >= 95) {
                this.showNotification('⚡ Ich bin noch nicht müde!', 'warning');
                return;
            }

            this.isSleeping = true;
            this.pet.stats.sleepCycles++;
            this.showNotification('😴 Gute Nacht...', 'info');
            document.getElementById('sleep-btn').querySelector('.btn-text').textContent = 'Aufwecken';
            document.getElementById('pet-expression').textContent = '😴';
            document.getElementById('pet-expression').style.display = 'block';

            // Faster energy recovery while sleeping
            const sleepInterval = setInterval(() => {
                if (!this.isSleeping) {
                    clearInterval(sleepInterval);
                    return;
                }

                this.pet.energy = Math.min(100, this.pet.energy + 2);
                this.pet.health = Math.min(100, this.pet.health + 0.5);
                this.updateDisplay();
            }, 1000);
        }

        this.updateDisplay();
        this.saveGame();
    }

    healPet() {
        if (this.pet.health >= 95) {
            this.showNotification('❤️ Ich bin gesund!', 'warning');
            return;
        }

        this.pet.health = Math.min(100, this.pet.health + 30);
        this.addXP(5);

        this.showNotification('💊 Medizin genommen!', 'success');
        this.createParticles('💚', 6);

        this.updateDisplay();
        this.saveGame();
    }

    petClick() {
        this.pet.happiness = Math.min(100, this.pet.happiness + 2);
        this.createParticles('💕', 1);
        this.updateDisplay();
    }

    addXP(amount) {
        this.pet.xp += amount;
        const xpNeeded = this.getXPNeeded();

        if (this.pet.xp >= xpNeeded) {
            this.pet.level++;
            this.pet.xp = 0;
            this.levelUp();
        }
    }

    getXPNeeded() {
        return 100 + (this.pet.level - 1) * 50;
    }

    levelUp() {
        this.showNotification(`🎊 Level ${this.pet.level} erreicht!`, 'success');
        this.createParticles('⭐', 15);

        if (this.pet.level === 5) this.unlockAchievement('level_5');
        if (this.pet.level === 10) this.unlockAchievement('level_10');

        // Bonus on level up
        this.pet.hunger = Math.min(100, this.pet.hunger + 10);
        this.pet.happiness = Math.min(100, this.pet.happiness + 10);
        this.pet.health = Math.min(100, this.pet.health + 10);

        this.saveGame();
    }

    updatePetSprite() {
        const sprites = {
            egg: { emoji: '🥚', label: 'Ei' },
            baby: { emoji: '🐣', label: 'Baby' },
            child: { emoji: '🐥', label: 'Kind' },
            teen: { emoji: '🐤', label: 'Teenager' },
            adult: { emoji: '🐔', label: 'Erwachsen' }
        };

        const sprite = sprites[this.pet.stage];
        document.querySelector('.pet-emoji').textContent = sprite.emoji;
        document.getElementById('stage-label').textContent = sprite.label;
    }

    checkEvolution() {
        const age = this.pet.age;
        let evolved = false;

        if (age >= 10 && this.pet.stage === 'adult') return;
        if (age >= 7 && this.pet.stage === 'teen') {
            this.pet.stage = 'adult';
            this.unlockAchievement('adult_stage');
            evolved = true;
        } else if (age >= 5 && this.pet.stage === 'child') {
            this.pet.stage = 'teen';
            this.unlockAchievement('teen_stage');
            evolved = true;
        } else if (age >= 2 && this.pet.stage === 'baby') {
            this.pet.stage = 'child';
            this.unlockAchievement('child_stage');
            evolved = true;
        }

        if (evolved) {
            this.updatePetSprite();
            this.showNotification(`🎉 ${this.pet.name} hat sich entwickelt!`, 'success');
            this.createParticles('✨', 20);
            this.saveGame();
        }
    }

    unlockAchievement(id) {
        const achievement = this.achievements.find(a => a.id === id);
        if (achievement && !achievement.unlocked) {
            achievement.unlocked = true;
            this.showNotification(`🏆 ${achievement.name} freigeschaltet!`, 'success');
            this.createParticles('🏆', 10);
            this.saveGame();
        }
    }

    checkAchievements() {
        const hour = new Date().getHours();
        if (hour >= 0 && hour < 6) this.unlockAchievement('night_owl');
        if (hour >= 6 && hour < 8) this.unlockAchievement('early_bird');

        if (this.pet.hunger === 100 && this.pet.happiness === 100 &&
            this.pet.health === 100 && this.pet.energy === 100 &&
            this.pet.cleanliness === 100) {
            this.unlockAchievement('perfect_care');
        }

        const daysAlive = Math.floor((Date.now() - this.pet.birthTime) / (1000 * 60 * 60 * 24));
        if (daysAlive >= 10) this.unlockAchievement('dedicated');
    }

    startGameLoop() {
        this.gameLoop = setInterval(() => {
            if (!this.pet.birthTime || this.pet.stage === 'egg') return;

            const now = Date.now();
            const timeDiff = (now - this.pet.lastUpdate) / 1000; // seconds

            // Decay rates (per second)
            const decayRate = this.isSleeping ? 0.5 : 1;

            this.pet.hunger = Math.max(0, this.pet.hunger - (0.05 * timeDiff * decayRate));
            this.pet.happiness = Math.max(0, this.pet.happiness - (0.03 * timeDiff * decayRate));
            this.pet.energy = this.isSleeping ?
                Math.min(100, this.pet.energy + (0.1 * timeDiff)) :
                Math.max(0, this.pet.energy - (0.04 * timeDiff));
            this.pet.cleanliness = Math.max(0, this.pet.cleanliness - (0.02 * timeDiff * decayRate));

            // Health depends on other stats
            if (this.pet.hunger < 30 || this.pet.happiness < 30 || this.pet.cleanliness < 30) {
                this.pet.health = Math.max(0, this.pet.health - (0.02 * timeDiff));
            } else if (this.pet.hunger > 70 && this.pet.happiness > 70 && this.pet.cleanliness > 70) {
                this.pet.health = Math.min(100, this.pet.health + (0.01 * timeDiff));
            }

            // Update age (in days)
            this.pet.age = Math.floor((now - this.pet.birthTime) / (1000 * 60 * 60 * 24));

            this.pet.lastUpdate = now;

            this.updateDisplay();
            this.updateExpression();
            this.checkEvolution();
            this.checkAchievements();
            this.checkCriticalStats();
            this.saveGame();
        }, 1000);
    }

    updateExpression() {
        if (this.isSleeping) {
            document.getElementById('pet-expression').textContent = '😴';
            return;
        }

        let expression = '😊';

        if (this.pet.health < 20) {
            expression = '🤢';
        } else if (this.pet.hunger < 20) {
            expression = '😫';
        } else if (this.pet.happiness < 20) {
            expression = '😢';
        } else if (this.pet.energy < 20) {
            expression = '😴';
        } else if (this.pet.cleanliness < 20) {
            expression = '🤢';
        } else if (this.pet.happiness > 80 && this.pet.hunger > 80) {
            expression = '😄';
        }

        document.getElementById('pet-expression').textContent = expression;
    }

    checkCriticalStats() {
        if (this.settings.notifications) {
            if (this.pet.hunger < 20 && !this.notificationTimeout) {
                this.showNotification('🍕 Ich habe Hunger!', 'warning');
                this.notificationTimeout = setTimeout(() => {
                    this.notificationTimeout = null;
                }, 60000);
            }

            if (this.pet.happiness < 20 && !this.notificationTimeout) {
                this.showNotification('😢 Mir ist langweilig!', 'warning');
                this.notificationTimeout = setTimeout(() => {
                    this.notificationTimeout = null;
                }, 60000);
            }

            if (this.pet.health < 20 && !this.notificationTimeout) {
                this.showNotification('💊 Ich fühle mich nicht gut!', 'warning');
                this.notificationTimeout = setTimeout(() => {
                    this.notificationTimeout = null;
                }, 60000);
            }
        }
    }

    updateDisplay() {
        if (!this.pet.name) return;

        // Update name and level
        document.getElementById('pet-name').textContent = this.pet.name;
        document.getElementById('level-display').textContent = this.pet.level;

        // Update status bars
        this.updateStatusBar('hunger-bar', 'hunger-value', this.pet.hunger);
        this.updateStatusBar('happiness-bar', 'happiness-value', this.pet.happiness);
        this.updateStatusBar('health-bar', 'health-value', this.pet.health);
        this.updateStatusBar('energy-bar', 'energy-value', this.pet.energy);
        this.updateStatusBar('clean-bar', 'clean-value', this.pet.cleanliness);

        // Update XP bar
        const xpNeeded = this.getXPNeeded();
        const xpPercent = (this.pet.xp / xpNeeded) * 100;
        document.getElementById('xp-bar').style.width = `${xpPercent}%`;
        document.getElementById('current-xp').textContent = Math.floor(this.pet.xp);
        document.getElementById('needed-xp').textContent = xpNeeded;
        document.getElementById('next-level').textContent = this.pet.level + 1;

        // Update time of day
        const hour = new Date().getHours();
        let timeIcon, timeText;

        if (hour >= 6 && hour < 12) {
            timeIcon = '🌅';
            timeText = 'Morgen';
        } else if (hour >= 12 && hour < 18) {
            timeIcon = '☀️';
            timeText = 'Tag';
        } else if (hour >= 18 && hour < 22) {
            timeIcon = '🌆';
            timeText = 'Abend';
        } else {
            timeIcon = '🌙';
            timeText = 'Nacht';
        }

        document.querySelector('.time-icon').textContent = timeIcon;
        document.querySelector('.time-text').textContent = timeText;
    }

    updateStatusBar(barId, valueId, value) {
        const bar = document.getElementById(barId);
        const valueEl = document.getElementById(valueId);

        bar.style.width = `${value}%`;
        valueEl.textContent = Math.floor(value);

        // Warning color if low
        if (value < 30) {
            bar.style.opacity = '0.6';
        } else {
            bar.style.opacity = '1';
        }
    }

    showStats() {
        document.getElementById('age-stat').textContent = `${this.pet.age} Tage`;
        document.getElementById('level-stat').textContent = this.pet.level;
        document.getElementById('evolution-stat').textContent =
            document.getElementById('stage-label').textContent;
        document.getElementById('games-played').textContent = this.pet.stats.gamesPlayed;
        document.getElementById('meals-fed').textContent = this.pet.stats.mealsFed;
        document.getElementById('happiness-moments').textContent = this.pet.stats.happinessMoments;

        // Update achievements list
        const achievementsList = document.getElementById('achievements-list');
        achievementsList.innerHTML = '';

        this.achievements.forEach(achievement => {
            const div = document.createElement('div');
            div.className = `achievement-item ${achievement.unlocked ? 'unlocked' : ''}`;
            div.innerHTML = `
                <span class="achievement-icon">${achievement.icon}</span>
                <div class="achievement-info">
                    <div class="achievement-name">${achievement.name}</div>
                    <div class="achievement-desc">${achievement.desc}</div>
                </div>
            `;
            achievementsList.appendChild(div);
        });

        this.showModal('stats-modal');
    }

    showSettings() {
        document.getElementById('sound-toggle').checked = this.settings.sound;
        document.getElementById('notifications-toggle').checked = this.settings.notifications;
        document.getElementById('dark-mode-toggle').checked = this.settings.darkMode;

        this.showModal('settings-modal');
    }

    showModal(modalId) {
        document.getElementById(modalId).classList.remove('hidden');
    }

    hideModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
    }

    showWelcomeModal() {
        document.getElementById('welcome-modal').classList.remove('hidden');
    }

    showNotification(message, type = 'info') {
        const notification = document.getElementById('notification');
        notification.textContent = message;
        notification.className = `notification ${type} show`;

        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }

    createParticles(emoji, count) {
        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                const particle = document.createElement('div');
                particle.className = 'particle';
                particle.textContent = emoji;
                particle.style.left = `${Math.random() * window.innerWidth}px`;
                particle.style.top = `${window.innerHeight - 100}px`;

                document.body.appendChild(particle);

                setTimeout(() => {
                    particle.remove();
                }, 2000);
            }, i * 100);
        }
    }

    saveGame() {
        const saveData = {
            pet: this.pet,
            achievements: this.achievements,
            settings: this.settings
        };

        localStorage.setItem('tamagotchi_save', JSON.stringify(saveData));
    }

    loadGame() {
        const saveData = localStorage.getItem('tamagotchi_save');

        if (saveData) {
            try {
                const data = JSON.parse(saveData);

                if (data.pet) {
                    this.pet = { ...this.pet, ...data.pet };
                }

                if (data.achievements) {
                    this.achievements = data.achievements;
                }

                if (data.settings) {
                    this.settings = data.settings;
                    document.body.classList.toggle('dark-mode', this.settings.darkMode);
                }

                this.updateDisplay();
                this.updatePetSprite();
            } catch (e) {
                console.error('Failed to load save data:', e);
            }
        }
    }

    resetGame() {
        localStorage.removeItem('tamagotchi_save');
        location.reload();
    }
}

// Initialize game when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new TamagotchiGame();
    });
} else {
    new TamagotchiGame();
}

// Service Worker Registration
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('service-worker.js')
            .then(reg => console.log('Service Worker registered'))
            .catch(err => console.log('Service Worker registration failed'));
    });
}
