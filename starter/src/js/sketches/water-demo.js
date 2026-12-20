
const waterSimulation = new p5(
    createWaterSketch({
        width: 680,
        height: 380
    }),
    'water-canvas'
);

const rippleButton = document.getElementById('water-ripple');
const pauseButton = document.getElementById('water-pause');
const resetButton = document.getElementById('water-reset');

const amplitudeSlider = document.getElementById('water-amplitude');
const radiusSlider = document.getElementById('water-radius');
const speedSlider = document.getElementById('water-speed');
const dampingSlider = document.getElementById('water-damping');
const paletteSelector = document.getElementById('water-palette');

function updatePauseButton() {
    pauseButton.textContent =
        waterSimulation.isLooping() ? 'Pause' : 'Resume';
}

rippleButton.addEventListener('click', () => {
    waterSimulation.createRipple();
});

pauseButton.addEventListener('click', () => {
    if (waterSimulation.isLooping()) {
        waterSimulation.noLoop();
    } else {
        waterSimulation.loop();
    }

    updatePauseButton();
});

resetButton.addEventListener('click', () => {
    waterSimulation.resetSimulation();

    amplitudeSlider.value = 180;
    radiusSlider.value = 5;
    speedSlider.value = 1;
    dampingSlider.value = 0.985;
    paletteSelector.value = 'bioluminescence';
});

amplitudeSlider.addEventListener('input', () => {
    waterSimulation.setAmplitude(
        Number(amplitudeSlider.value)
    );
});

radiusSlider.addEventListener('input', () => {
    waterSimulation.setRadius(
        Number(radiusSlider.value)
    );
});

speedSlider.addEventListener('input', () => {
    waterSimulation.setSpeed(
        Number(speedSlider.value)
    );
});

dampingSlider.addEventListener('input', () => {
    waterSimulation.setDamping(
        Number(dampingSlider.value)
    );
});

paletteSelector.addEventListener('change', () => {
    waterSimulation.setPalette(
        paletteSelector.value
    );
});

if (
    window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches
) {
    pauseButton.textContent = 'Resume';
}

const captureButton = document.getElementById('water-capture');

captureButton.addEventListener('click', () => {
    const timestamp = new Date()
        .toISOString()
        .replace(/[:.]/g, '-');

    waterSimulation.saveCanvas(
        `elementalcodex-water-${timestamp}`,
        'png'
    );
});