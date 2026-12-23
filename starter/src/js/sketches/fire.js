
function createFireSketch(options = {}) {
    return (p) => {
        const width = options.width ?? 680;
        const height = options.height ?? 380;

        const defaults = {
            intensity: 50,
            wind: 0,
            turbulence: 30,
            size: 50,
            lifespan: 50,
            buoyancy: 60,
            persistence: 40,
            palette: 'inferno'
        };

        const palettes = {
            inferno: [
                '#641818', '#d83c12',
                '#ff9426', '#fff4b8'
            ],
            plasma: [
                '#331066', '#8735dc',
                '#ed58e9', '#fce2ff'
            ],
            ion: [
                '#092b80', '#1469de',
                '#46dcff', '#e4ffff'
            ],
            alchemical: [
                '#164b46', '#319c83',
                '#d4b56d', '#fff0bd'
            ],
            ghost: [
                '#293747', '#657e94',
                '#c4dce5', '#ffffff'
            ]
        };

        let settings = { ...defaults };

        let initialSources = [[0.5, 0.88]];
        let initialSeed = 12;

        let particles = [];
        let sources = [];

        let gustX = 0;
        let gustY = 0;
        let previousPointer = null;

        const maxParticles = 6000;
        const maxSources = 12;

        function notifySceneChange() {
            if (typeof options.onSceneChange === 'function') {
                options.onSceneChange();
            }
        }

        function addSource(x, y) {
            if (sources.length >= maxSources) {
                sources.shift();
            }

            const source = {
                x,
                y,
                accumulator: 0
            };

            sources.push(source);

            return source;
        }

        function createParticle(source) {
            return {
                x: source.x + p.random(-8, 8),
                y: source.y + p.random(-3, 3),
                vx: p.random(-0.7, 0.7),
                vy: p.random(-2.4, -0.6),
                age: 0,

                lifespan:
                    p.random(25, 65) *
                    (0.4 + settings.lifespan / 50),

                radius:
                    p.random(3, 12) *
                    (0.3 + settings.size / 50),

                seed: p.random(1000)
            };
        }

        function emitParticles(dt = 1) {
            const rate =
                settings.intensity / 100 * 24;

            for (const source of sources) {
                source.accumulator += rate * dt;

                while (source.accumulator >= 1) {
                    source.accumulator--;

                    if (particles.length < maxParticles) {
                        particles.push(
                            createParticle(source)
                        );
                    }
                }
            }
        }

        function updateParticles(dt = 1) {
            const wind =
                0.12 * settings.wind / 100;

            const buoyancy =
                0.12 * settings.buoyancy / 100;

            const turbulence =
                0.35 * settings.turbulence / 100;

            const drag = Math.pow(0.985, dt);

            for (const particle of particles) {
                const noiseX =
                    p.noise(
                        particle.seed,
                        particle.age * 0.045
                    ) * 2 - 1;

                const noiseY =
                    p.noise(
                        particle.seed + 100,
                        particle.age * 0.045
                    ) * 2 - 1;

                particle.vx += (
                    wind +
                    noiseX * turbulence +
                    gustX * 0.025
                ) * dt;

                particle.vy += (
                    -buoyancy +
                    noiseY * turbulence +
                    gustY * 0.025
                ) * dt;

                particle.vx *= drag;
                particle.vy *= drag;

                particle.x += particle.vx * dt;
                particle.y += particle.vy * dt;
                particle.age += dt;
            }

            particles = particles.filter(
                particle =>
                    particle.age < particle.lifespan &&
                    particle.x > -80 &&
                    particle.x < width + 80 &&
                    particle.y > -80 &&
                    particle.y < height + 80
            );

            gustX *= Math.pow(0.92, dt);
            gustY *= Math.pow(0.92, dt);
        }

        function renderFire(clear = false) {
            p.blendMode(p.BLEND);

            const alpha = clear
                ? 255
                : 255 - settings.persistence * 2.4;

            p.background(11, 19, 43, alpha);

            p.blendMode(p.ADD);
            p.noStroke();

            const colors = palettes[settings.palette]
                .map(color => p.color(color));

            for (const particle of particles) {
                const life = p.constrain(
                    1 - particle.age / particle.lifespan,
                    0,
                    1
                );

                const position = life * 3;

                const index = Math.min(
                    Math.floor(position),
                    2
                );

                const color = p.lerpColor(
                    colors[index],
                    colors[index + 1],
                    position - index
                );

                const radius =
                    particle.radius *
                    (0.35 + 0.65 * life);

                color.setAlpha(18 * life);
                p.fill(color);
                p.circle(
                    particle.x,
                    particle.y,
                    radius * 3
                );

                color.setAlpha(65 * life);
                p.fill(color);
                p.circle(
                    particle.x,
                    particle.y,
                    radius * 1.6
                );

                color.setAlpha(130 * life);
                p.fill(color);
                p.circle(
                    particle.x,
                    particle.y,
                    radius * 0.65
                );
            }

            p.blendMode(p.BLEND);
        }

        function warmUpSource(source) {
            const count = Math.min(
                80,
                Math.ceil(settings.intensity * 0.8)
            );

            for (let i = 0; i < count; i++) {
                if (particles.length >= maxParticles) {
                    break;
                }

                const particle = createParticle(source);

                particle.age = p.random(
                    0,
                    particle.lifespan * 0.6
                );

                particle.y +=
                    particle.vy * particle.age;

                particle.x += p.random(-12, 12);

                particles.push(particle);
            }
        }

        function clearScene() {
            particles = [];
            sources = [];

            gustX = 0;
            gustY = 0;

            previousPointer = null;
        }

        // Recreate the original sources using
        // the current parameter values.

        function restartScene() {
            clearScene();

            p.randomSeed(initialSeed);
            p.noiseSeed(initialSeed);

            for (const [x, y] of initialSources) {
                addSource(x * width, y * height);
            }

            // Fire needs a brief warm-up to make
            // its persistent emitters visible.

            for (let step = 0; step < 45; step++) {
                emitParticles(1);
                updateParticles(1);
            }

            renderFire(true);
        }

        // Restore preset settings and source positions.

        p.loadPreset = (preset) => {
            settings = {
                ...defaults,
                ...preset.settings
            };

            initialSources = preset.sources.map(
                ([x, y]) => [x, y]
            );

            initialSeed = Number.isFinite(preset.seed)
                ? preset.seed
                : 12;

            restartScene();
        };

        // Preserve current parameters.

        p.restartSimulation = () => {
            restartScene();
        };

        p.clearFire = () => {
            clearScene();
            renderFire(true);
        };

        p.restoreDefaults = () => {
            settings = { ...defaults };
            renderFire(true);
        };

        p.setParameter = (name, value) => {
            if (
                Object.prototype.hasOwnProperty.call(
                    defaults, name
                ) &&
                name !== 'palette'
            ) {
                settings[name] = value;
            }
        };

        p.setPalette = (name) => {
            if (palettes[name]) {
                settings.palette = name;
                renderFire(true);
            }
        };

        p.createFire = () => {
            const source = addSource(
                p.random(width * 0.15, width * 0.85),
                p.random(height * 0.45, height * 0.9)
            );

            warmUpSource(source);
            notifySceneChange();

            if (!p.isLooping()) {
                renderFire();
            }
        };

        function getPointer(event) {
            const rect =
                event.currentTarget.getBoundingClientRect();

            return {
                x: (event.clientX - rect.left) *
                    width / rect.width,

                y: (event.clientY - rect.top) *
                    height / rect.height
            };
        }

        p.setup = () => {
            const canvas = p.createCanvas(width, height);

            enableCanvasKeyboard(canvas.elt, width, height, 10, (x, y) => {
                const source = addSource(x, y);
                warmUpSource(source);
                notifySceneChange();
                if (!p.isLooping()) renderFire();
            }, (dx, dy) => { gustX = dx; gustY = dy; });

            p.pixelDensity(1);
            p.frameRate(60);

            canvas.elt.addEventListener(
                'pointerdown',
                event => {
                    if (event.button !== 0) return;

                    const point = getPointer(event);

                    const source = addSource(
                        point.x,
                        point.y
                    );

                    warmUpSource(source);
                    notifySceneChange();

                    if (!p.isLooping()) {
                        renderFire();
                    }
                }
            );

            canvas.elt.addEventListener(
                'pointermove',
                event => {
                    const point = getPointer(event);

                    if (previousPointer) {
                        gustX = p.constrain(
                            (point.x - previousPointer.x)
                                * 0.5,
                            -20,
                            20
                        );

                        gustY = p.constrain(
                            (point.y - previousPointer.y)
                                * 0.5,
                            -20,
                            20
                        );
                    }

                    previousPointer = point;
                }
            );

            function clearPointer() {
                previousPointer = null;
            }

            canvas.elt.addEventListener(
                'pointerleave', clearPointer
            );

            canvas.elt.addEventListener(
                'pointercancel', clearPointer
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
            const dt = p.constrain(
                p.deltaTime / 16.67,
                0.1,
                2
            );

            emitParticles(dt);
            updateParticles(dt);
            renderFire();
        };
    };
}
