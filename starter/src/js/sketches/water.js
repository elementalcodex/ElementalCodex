
function createWaterSketch(options = {}) {
    return (p) => {
        const width = options.width ?? 680;
        const height = options.height ?? 380;

        const resolution = 2;
        const cols = Math.floor(width / resolution);
        const rows = Math.floor(height / resolution);
        const size = cols * rows;

        let previous = new Float32Array(size);
        let current = new Float32Array(size);
        let next = new Float32Array(size);

        let surface;
        let imageData;
        let stepAccumulator = 0;

        const defaults = {
            amplitude: 180,
            radius: 5,
            speed: 1,
            damping: 0.985,
            palette: 'bioluminescence'
        };

        let settings = { ...defaults };
        let initialRipples = [[0.5, 0.5]];

        const palettes = {
            bioluminescence: {
                base: [11, 19, 43],
                crest: [221, 255, 245],
                trough: [141, 94, 255]
            },
            ocean: {
                base: [5, 15, 37],
                crest: [199, 244, 255],
                trough: [25, 88, 173]
            },
            gold: {
                base: [24, 19, 27],
                crest: [255, 244, 194],
                trough: [190, 60, 25]
            },
            iridescence: {
                base: [11, 19, 43],
                crest: [234, 255, 112],
                trough: [236, 66, 181]
            }
        };

        function notifySceneChange() {
            if (typeof options.onSceneChange === 'function') {
                options.onSceneChange();
            }
        }

        function clearField() {
            previous.fill(0);
            current.fill(0);
            next.fill(0);
            stepAccumulator = 0;
        }

        function disturb(x, y) {
            const centerX = Math.floor(x / resolution);
            const centerY = Math.floor(y / resolution);
            const radius = settings.radius;

            for (let dy = -radius; dy <= radius; dy++) {
                for (let dx = -radius; dx <= radius; dx++) {
                    const distance = Math.sqrt(
                        dx * dx + dy * dy
                    );

                    if (distance > radius) continue;

                    const gx = centerX + dx;
                    const gy = centerY + dy;

                    if (
                        gx <= 0 ||
                        gx >= cols - 1 ||
                        gy <= 0 ||
                        gy >= rows - 1
                    ) continue;

                    const strength = Math.cos(
                        distance / radius * Math.PI / 2
                    );

                    current[gx + gy * cols] +=
                        settings.amplitude * strength;
                }
            }
        }

        function updateWaves() {
            for (let y = 1; y < rows - 1; y++) {
                for (let x = 1; x < cols - 1; x++) {
                    const index = x + y * cols;

                    next[index] = (
                        (
                            current[index - 1] +
                            current[index + 1] +
                            current[index - cols] +
                            current[index + cols]
                        ) / 2 -
                        previous[index]
                    ) * settings.damping;
                }
            }

            const temporary = previous;
            previous = current;
            current = next;
            next = temporary;
        }

        function renderWater() {
            const palette = palettes[settings.palette];
            const pixels = imageData.data;

            for (let i = 0; i < size; i++) {
                const heightValue = current[i];

                const strength = Math.min(
                    Math.abs(heightValue) / 35,
                    1
                );

                const target = heightValue >= 0
                    ? palette.crest
                    : palette.trough;

                const index = i * 4;

                pixels[index] =
                    palette.base[0] +
                    (target[0] - palette.base[0]) *
                    strength * strength;

                pixels[index + 1] =
                    palette.base[1] +
                    (target[1] - palette.base[1]) *
                    strength;

                pixels[index + 2] =
                    palette.base[2] +
                    (target[2] - palette.base[2]) *
                    strength;

                pixels[index + 3] = 255;
            }

            surface.drawingContext.putImageData(
                imageData, 0, 0
            );

            p.image(surface, 0, 0, p.width, p.height);
        }

        // Recreate the initial scene using current settings.

        function restartScene() {
            clearField();

            for (const [x, y] of initialRipples) {
                disturb(x * width, y * height);
            }

            renderWater();
        }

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

        function createPointerRipple(event) {
            const point = getPointer(event);

            disturb(point.x, point.y);
            notifySceneChange();

            if (!p.isLooping()) {
                renderWater();
            }
        }

        // Restore both preset settings and initial conditions.

        p.loadPreset = (preset) => {
            settings = {
                ...defaults,
                ...preset.settings
            };

            initialRipples = preset.ripples.map(
                ([x, y]) => [x, y]
            );

            restartScene();
        };

        // Restart without changing parameters.

        p.restartSimulation = () => {
            restartScene();
        };

        // Remove waves without changing the configuration.

        p.clearSimulation = () => {
            clearField();
            renderWater();
        };

        p.setAmplitude = (value) => {
            settings.amplitude = value;
        };

        p.setRadius = (value) => {
            settings.radius = value;
        };

        p.setSpeed = (value) => {
            settings.speed = value;
        };

        p.setDamping = (value) => {
            settings.damping = value;
        };

        p.setPalette = (name) => {
            if (palettes[name]) {
                settings.palette = name;
                renderWater();
            }
        };

        p.createRipple = () => {
            disturb(
                p.random(width * 0.15, width * 0.85),
                p.random(height * 0.15, height * 0.85)
            );

            notifySceneChange();

            if (!p.isLooping()) {
                renderWater();
            }
        };

        p.restoreDefaults = () => {
            settings = { ...defaults };
            stepAccumulator = 0;
            renderWater();
        };

        p.setup = () => {
            const canvas = p.createCanvas(width, height);

            enableCanvasKeyboard(canvas.elt, width, height, 10, (x, y) => {
                disturb(x, y);
                notifySceneChange();
                if (!p.isLooping()) renderWater();
            });

            p.pixelDensity(1);
            p.frameRate(60);

            surface = p.createGraphics(cols, rows);
            surface.pixelDensity(1);

            imageData =
                surface.drawingContext.createImageData(
                    cols, rows
                );

            let activePointer = null;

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

                    createPointerRipple(event);
                }
            );

            canvas.elt.addEventListener(
                'pointermove',
                event => {
                    if (event.pointerId === activePointer) {
                        createPointerRipple(event);
                    }
                }
            );

            function endPointer(event) {
                if (event.pointerId === activePointer) {
                    activePointer = null;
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
            stepAccumulator += settings.speed;

            while (stepAccumulator >= 1) {
                updateWaves();
                stepAccumulator--;
            }

            renderWater();
        };
    };
}
