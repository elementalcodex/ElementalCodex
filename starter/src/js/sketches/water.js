
function createWaterSketch(options = {}) {
    return (p) => {
        const canvasWidth = options.width ?? 680;
        const canvasHeight = options.height ?? 380;
        const resolution = 2;

        const cols = Math.floor(canvasWidth / resolution);
        const rows = Math.floor(canvasHeight / resolution);
        const size = cols * rows;

        let previous = new Float32Array(size);
        let current = new Float32Array(size);
        let next = new Float32Array(size);

        const defaults = {
            amplitude: 180,
            radius: 5,
            speed: 1,
            damping: 0.985,
            palette: 'bioluminescence'
        };

        let settings = { ...defaults };
        let stepAccumulator = 0;

        let surface;
        let imageData;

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

        function disturb(x, y) {
            const cx = Math.floor(x / resolution);
            const cy = Math.floor(y / resolution);
            const radius = settings.radius;

            for (let dy = -radius; dy <= radius; dy++) {
                for (let dx = -radius; dx <= radius; dx++) {
                    const distance = Math.hypot(dx, dy);

                    const gx = cx + dx;
                    const gy = cy + dy;

                    if (
                        distance < radius &&
                        gx > 0 && gx < cols - 1 &&
                        gy > 0 && gy < rows - 1
                    ) {
                        const strength = Math.cos(
                            distance / radius * Math.PI / 2
                        );

                        current[gy * cols + gx] +=
                            settings.amplitude * strength;
                    }
                }
            }
        }

        function updateWaves() {
            for (let y = 1; y < rows - 1; y++) {
                for (let x = 1; x < cols - 1; x++) {
                    const i = y * cols + x;

                    next[i] = (
                        (
                            current[i - 1] +
                            current[i + 1] +
                            current[i - cols] +
                            current[i + cols]
                        ) / 2 - previous[i]
                    ) * settings.damping;
                }
            }

            const temp = previous;
            previous = current;
            current = next;
            next = temp;
        }

        function renderWater() {
            const palette = palettes[settings.palette];
            const pixels = imageData.data;

            for (let i = 0; i < size; i++) {
                const height = current[i];

                const strength = p.constrain(
                    Math.abs(height) / 35, 0, 1
                );

                const target = height >= 0
                    ? palette.crest
                    : palette.trough;

                const pixel = i * 4;

                pixels[pixel] =
                    palette.base[0] +
                    (target[0] - palette.base[0]) *
                    strength ** 2;

                pixels[pixel + 1] =
                    palette.base[1] +
                    (target[1] - palette.base[1]) *
                    strength;

                pixels[pixel + 2] =
                    palette.base[2] +
                    (target[2] - palette.base[2]) *
                    strength;

                pixels[pixel + 3] = 255;
            }

            surface.drawingContext.putImageData(
                imageData, 0, 0
            );

            p.image(surface, 0, 0, p.width, p.height);
        }

        function handlePointer(event) {
            const rect =
                event.currentTarget.getBoundingClientRect();

            const x =
                (event.clientX - rect.left) *
                p.width / rect.width;

            const y =
                (event.clientY - rect.top) *
                p.height / rect.height;

            disturb(x, y);

            if (!p.isLooping()) {
                renderWater();
            }
        }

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

        p.setPalette = (value) => {
            if (palettes[value]) {
                settings.palette = value;
                renderWater();
            }
        };

        p.createRipple = () => {
            const x = p.random(p.width * 0.15, p.width * 0.85);
            const y = p.random(p.height * 0.15, p.height * 0.85);

            disturb(x, y);

            if (!p.isLooping()) {
                renderWater();
            }
        };

        p.resetSimulation = () => {
            previous.fill(0);
            current.fill(0);
            next.fill(0);

            settings = { ...defaults };
            stepAccumulator = 0;

            renderWater();
        };

        p.setup = () => {
            const canvas = p.createCanvas(
                canvasWidth,
                canvasHeight
            );

            p.pixelDensity(1);
            p.frameRate(60);

            surface = p.createGraphics(cols, rows);
            surface.pixelDensity(1);

            imageData =
                surface.drawingContext.createImageData(
                    cols, rows
                );

            canvas.elt.addEventListener(
                'pointerdown',
                event => {
                    canvas.elt.setPointerCapture(event.pointerId);
                    handlePointer(event);
                }
            );

            canvas.elt.addEventListener(
                'pointermove',
                event => {
                    if (event.buttons === 1) {
                        handlePointer(event);
                    }
                }
            );

            disturb(p.width / 2, p.height / 2);

            renderWater();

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
                stepAccumulator -= 1;
            }

            renderWater();
        };
    };
}
