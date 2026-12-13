function createFireSketch(options = {}) {

    return (p) => {

        const particles = [];

        let heat = 0.5;
        let targetHeat = 0.5;

        let windX = 0;
        let manualWind = 0;
        let windY = 0;

        let previousPointer = null;

        const canvasWidth = options.width ?? 680;
        const canvasHeight = options.height ?? 380;
        const sensitivity = options.sensitivity ?? 1.6;
        const interactive = options.interactive ?? true;

        // PARTICLE CLASS

        class Particle {

            constructor() {

                this.x = p.width / 2
                    + p.random(-1, 1) * (14 + heat * 50);

                this.y = p.height * 0.9 + p.random(8);

                this.vx = p.random(-1, 1);

                this.vy = -0.7
                    - p.random(1 + heat * 4.8);

                this.life = 1;
                this.decay = p.random(0.009, 0.021);

                this.radius = p.random(
                    1.5,
                    3.5 + heat * 6
                );
            }

            update(dt) {
                const totalWind = windX + manualWind;

                this.vx += (
                    (totalWind * 0.25 - this.vx) * 0.055
                    + p.random(-0.125, 0.125)
                ) * dt;

                this.x += (this.vx + totalWind * 0.25) * dt;

                this.y += (this.vy + windY * 0.18) * dt;

                this.life -= this.decay * dt;
            }

            display() {

                const r = this.radius
                    * (0.4 + this.life * 0.8);

                const green = 35 + this.life * 185;
                const blue = this.life ** 2 * 130;

                p.noStroke();

                // Outer glow
                p.fill(
                    255,
                    green,
                    blue,
                    this.life * 30
                );

                p.circle(this.x, this.y, r * 4.6);

                // Bright inner particle
                p.fill(
                    255,
                    green,
                    blue,
                    this.life * 165
                );

                p.circle(this.x, this.y, r * 2);
            }

            isDead() {

                return this.life <= 0
                    || this.x < -40
                    || this.x > p.width + 40
                    || this.y < -40
                    || this.y > p.height + 40;
            }
        }

        // POINTER INTERACTION

        function handlePointer(event) {

            const rect =
                event.currentTarget.getBoundingClientRect();

            const x =
                (event.clientX - rect.left)
                * p.width / rect.width;

            const y =
                (event.clientY - rect.top)
                * p.height / rect.height;

            // Vertical position controls intensity
            targetHeat = p.map(
                y, 0, p.height, 1, 0.03, true
            );

            if (previousPointer) {

                const elapsed = Math.max(
                    8,
                    event.timeStamp - previousPointer.time
                );

                // Pointer velocity
                const vx =
                    (x - previousPointer.x) * 16.67 / elapsed;

                const vy =
                    (y - previousPointer.y) * 16.67 / elapsed;

                // Persistent wind vector
                windX = p.constrain(
                    windX * 0.55 + vx * sensitivity * 0.45,
                    -28, 28
                );

                windY = p.constrain(
                    windY * 0.55 + vy * sensitivity * 0.22,
                    -15, 15
                );
            }

            previousPointer = {
                x,
                y,
                time: event.timeStamp
            };
        }

        p.setIntensity = (value) => {
            targetHeat = p.constrain(value, 0.03, 1);
        };

        p.setWind = (value) => {
            manualWind = p.constrain(value, -1, 1) * 20;
        };

        p.resetSimulation = () => {
            particles.length = 0;

            heat = 0.5;
            targetHeat = 0.5;

            windX = 0;
            manualWind = 0;
            windY = 0;

            previousPointer = null;

            p.blendMode(p.BLEND);
            p.background(11, 19, 43);
        };




        // SETUP
        p.setup = () => {

            const canvas = p.createCanvas(
                canvasWidth,
                canvasHeight
            );

            p.pixelDensity(1);
            p.frameRate(60);
            p.background(11, 19, 43);

            if (interactive) {

                canvas.elt.addEventListener(
                    'pointermove',
                    handlePointer
                );

                canvas.elt.addEventListener(
                    'pointerleave',
                    () => {
                        previousPointer = null;
                    }
                );
            }

            if (window.matchMedia(
                '(prefers-reduced-motion: reduce)'
            ).matches) {
                p.noLoop();
            }
        };

        // ANIMATION LOOP

        p.draw = () => {

            const dt = p.constrain(
                p.deltaTime / 16.67,
                0.1,
                2
            );

            // Smooth intensity transitions
            heat = p.lerp(
                heat,
                targetHeat,
                1 - Math.pow(0.945, dt)
            );

            // Wind gradually dissipates
            windX *= Math.pow(0.95, dt);
            windY *= Math.pow(0.94, dt);

            // Generate new particles
            const emission = Math.round(
                (2 + heat * 27) * dt
            );

            for (let i = 0; i < emission; i++) {

                if (particles.length < 2500) {
                    particles.push(new Particle());
                }
            }

            // Semi-transparent background creates trails
            p.blendMode(p.BLEND);
            p.background(11, 19, 43, 72);

            // Additive blending creates luminous fire
            p.blendMode(p.ADD);

            for (let i = particles.length - 1; i >= 0; i--) {

                const particle = particles[i];

                particle.update(dt);

                if (particle.isDead()) {
                    particles.splice(i, 1);
                } else {
                    particle.display();
                }
            }

            p.blendMode(p.BLEND);
        };
    };
}