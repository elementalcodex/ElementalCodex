
function createLifeSketch(options = {}) {
    return (p) => {
        const width = options.width ?? 680;
        const height = options.height ?? 380;

        const cellSize = 5;
        const cols = Math.floor(width / cellSize);
        const rows = Math.floor(height / cellSize);
        const size = cols * rows;

        let current = new Uint16Array(size);
        let next = new Uint16Array(size);

        let generation = 0;
        let population = 0;
        let accumulator = 0;

        const defaults = {
            speed: 12,
            density: 0.30,
            brush: 1,
            rules: 'conway',
            palette: 'genesis'
        };

        let settings = { ...defaults };

        let initialSeed = 12;
        let initialScene = { type: 'random' };

        const ruleSystems = {
            conway: {
                birth: new Set([3]),
                survival: new Set([2, 3])
            },
            highlife: {
                birth: new Set([3, 6]),
                survival: new Set([2, 3])
            },
            seeds: {
                birth: new Set([2]),
                survival: new Set()
            },
            daynight: {
                birth: new Set([3, 6, 7, 8]),
                survival: new Set([3, 4, 6, 7, 8])
            },
            replicator: {
                birth: new Set([1, 3, 5, 7]),
                survival: new Set([1, 3, 5, 7])
            }
        };

        const palettes = {
            genesis: [
                '#b9f7a8', '#61bdb4',
                '#419c70', '#d4b56d'
            ],
            alien: [
                '#efff8c', '#b7ef39',
                '#8549c8', '#ed49aa'
            ],
            cybernetic: [
                '#d5ffff', '#36d9ff',
                '#3366ce', '#c9aaff'
            ],
            gold: [
                '#fff4c2', '#e7c46a',
                '#b37b32', '#aa6338'
            ]
        };

        const organisms = {
            block: [
                [0, 0], [1, 0],
                [0, 1], [1, 1]
            ],
            blinker: [
                [0, 0], [1, 0], [2, 0]
            ],
            glider: [
                [1, 0], [2, 1],
                [0, 2], [1, 2], [2, 2]
            ],
            rpentomino: [
                [1, 0], [2, 0],
                [0, 1], [1, 1],
                [1, 2]
            ],
            acorn: [
                [1, 0], [3, 1],
                [0, 2], [1, 2],
                [4, 2], [5, 2], [6, 2]
            ],
            spaceship: [
                [1, 0], [4, 0],
                [0, 1], [0, 2], [4, 2],
                [0, 3], [1, 3], [2, 3], [3, 3]
            ]
        };

        function notifySceneChange() {
            if (typeof options.onSceneChange === 'function') {
                options.onSceneChange();
            }
        }

        function clearField() {
            current.fill(0);
            next.fill(0);

            generation = 0;
            population = 0;
            accumulator = 0;
        }

        function randomizeField() {
            for (let i = 0; i < size; i++) {
                current[i] =
                    p.random() < settings.density ? 1 : 0;
            }
        }

        function placeOrganism(name) {
            const pattern = organisms[name];

            if (!pattern) return;

            const patternWidth =
                Math.max(...pattern.map(cell => cell[0])) + 1;

            const patternHeight =
                Math.max(...pattern.map(cell => cell[1])) + 1;

            const startX =
                Math.floor((cols - patternWidth) / 2);

            const startY =
                Math.floor((rows - patternHeight) / 2);

            for (const [dx, dy] of pattern) {
                const x = startX + dx;
                const y = startY + dy;

                current[x + y * cols] = 1;
            }
        }

        function countNeighbors(x, y) {
            let count = 0;

            for (let dy = -1; dy <= 1; dy++) {
                for (let dx = -1; dx <= 1; dx++) {
                    if (dx === 0 && dy === 0) continue;

                    const nx = (x + dx + cols) % cols;
                    const ny = (y + dy + rows) % rows;

                    if (current[nx + ny * cols] > 0) {
                        count++;
                    }
                }
            }

            return count;
        }

        function updateGeneration() {
            const rules = ruleSystems[settings.rules];

            for (let y = 0; y < rows; y++) {
                for (let x = 0; x < cols; x++) {
                    const index = x + y * cols;
                    const age = current[index];

                    const neighbors =
                        countNeighbors(x, y);

                    if (age > 0) {
                        next[index] =
                            rules.survival.has(neighbors)
                                ? Math.min(age + 1, 65535)
                                : 0;
                    } else {
                        next[index] =
                            rules.birth.has(neighbors)
                                ? 1
                                : 0;
                    }
                }
            }

            const temporary = current;
            current = next;
            next = temporary;

            generation++;
        }

        function renderLife() {
            p.background('#0b132b');
            p.noStroke();

            const palette = palettes[settings.palette];

            population = 0;

            for (let y = 0; y < rows; y++) {
                for (let x = 0; x < cols; x++) {
                    const age = current[x + y * cols];

                    if (age === 0) continue;

                    population++;

                    let colorIndex = 0;

                    if (age >= 15) {
                        colorIndex = 3;
                    } else if (age >= 5) {
                        colorIndex = 2;
                    } else if (age >= 2) {
                        colorIndex = 1;
                    }

                    p.fill(palette[colorIndex]);

                    p.rect(
                        x * cellSize,
                        y * cellSize,
                        cellSize - 1,
                        cellSize - 1
                    );
                }
            }
        }

        // Reproduce the original initial conditions.

        function restartScene() {
            clearField();

            p.randomSeed(initialSeed);

            if (initialScene.type === 'random') {
                randomizeField();
            }

            if (initialScene.type === 'organism') {
                placeOrganism(initialScene.organism);
            }

            renderLife();
        }

        p.loadPreset = (preset) => {
            settings = {
                ...defaults,
                ...preset.settings
            };

            initialSeed = Number.isFinite(preset.seed)
                ? preset.seed
                : 12;

            initialScene = { ...preset.scene };

            restartScene();
        };

        p.restartSimulation = () => {
            restartScene();
        };

        p.randomizePopulation = () => {
            clearField();

            randomizeField();
            renderLife();

            notifySceneChange();
        };

        p.clearPopulation = () => {
            clearField();
            renderLife();

            notifySceneChange();
        };

        p.nextGeneration = () => {
            accumulator = 0;

            updateGeneration();
            renderLife();
        };

        p.insertOrganism = (name) => {
            placeOrganism(name);
            renderLife();

            notifySceneChange();
        };

        p.setSpeed = (value) => {
            settings.speed = value;
        };

        p.setDensity = (value) => {
            settings.density = value;
        };

        p.setBrush = (value) => {
            settings.brush = value;
        };

        p.setRules = (name) => {
            if (ruleSystems[name]) {
                settings.rules = name;
            }
        };

        p.setPalette = (name) => {
            if (palettes[name]) {
                settings.palette = name;
                renderLife();
            }
        };

        p.getStats = () => ({
            generation,
            population
        });

        function getCell(event) {
            const rect =
                event.currentTarget.getBoundingClientRect();

            const x = Math.floor(
                (event.clientX - rect.left) *
                width / rect.width / cellSize
            );

            const y = Math.floor(
                (event.clientY - rect.top) *
                height / rect.height / cellSize
            );

            return {
                x: p.constrain(x, 0, cols - 1),
                y: p.constrain(y, 0, rows - 1)
            };
        }

        function paintCell(x, y, alive) {
            const radius =
                Math.floor(settings.brush / 2);

            for (let dy = -radius; dy <= radius; dy++) {
                for (let dx = -radius; dx <= radius; dx++) {
                    const nx = x + dx;
                    const ny = y + dy;

                    if (
                        nx < 0 || nx >= cols ||
                        ny < 0 || ny >= rows
                    ) continue;

                    const index = nx + ny * cols;

                    if (alive) {
                        if (current[index] === 0) {
                            current[index] = 1;
                        }
                    } else {
                        current[index] = 0;
                    }
                }
            }
        }

        function paintLine(start, end, alive) {
            const dx = end.x - start.x;
            const dy = end.y - start.y;

            const steps = Math.max(
                Math.abs(dx),
                Math.abs(dy),
                1
            );

            for (let i = 0; i <= steps; i++) {
                const x = Math.round(
                    start.x + dx * i / steps
                );

                const y = Math.round(
                    start.y + dy * i / steps
                );

                paintCell(x, y, alive);
            }
        }

        p.setup = () => {
            const canvas = p.createCanvas(width, height);

            p.pixelDensity(1);
            p.frameRate(60);

            let activePointer = null;
            let lastCell = null;
            let paintAlive = true;

            canvas.elt.addEventListener(
                'pointerdown',
                event => {
                    if (
                        event.button !== 0 ||
                        activePointer !== null
                    ) return;

                    activePointer = event.pointerId;

                    canvas.elt.setPointerCapture(
                        event.pointerId
                    );

                    const cell = getCell(event);

                    paintAlive =
                        current[cell.x + cell.y * cols] === 0;

                    paintCell(
                        cell.x,
                        cell.y,
                        paintAlive
                    );

                    lastCell = cell;

                    notifySceneChange();

                    if (!p.isLooping()) {
                        renderLife();
                    }
                }
            );

            canvas.elt.addEventListener(
                'pointermove',
                event => {
                    if (event.pointerId !== activePointer) {
                        return;
                    }

                    const cell = getCell(event);

                    paintLine(
                        lastCell,
                        cell,
                        paintAlive
                    );

                    lastCell = cell;

                    if (!p.isLooping()) {
                        renderLife();
                    }
                }
            );

            function endPointer(event) {
                if (event.pointerId === activePointer) {
                    activePointer = null;
                    lastCell = null;
                }
            }

            canvas.elt.addEventListener(
                'pointerup', endPointer
            );

            canvas.elt.addEventListener(
                'pointercancel', endPointer
            );

            canvas.elt.addEventListener(
                'lostpointercapture', endPointer
            );

            restartScene();

            if (
                window.matchMedia(
                    '(prefers-reduced-motion: reduce)'
                ).matches
            ) {
                p.noLoop();
            }
        };

        p.draw = () => {
            accumulator +=
                Math.min(p.deltaTime, 100) /
                1000 * settings.speed;

            while (accumulator >= 1) {
                updateGeneration();
                accumulator--;
            }

            renderLife();
        };
    };
}
