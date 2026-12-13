const fireSimulation = new p5(
    createFireSketch({
        width: 680,
        height: 380,
        sensitivity: 1.6,
        interactive: true
    }),
    'fire-canvas'
);

const pauseButton = document.getElementById('fire-pause');
const resetButton = document.getElementById('fire-reset');

const intensitySlider = document.getElementById('fire-intensity');
const windSlider = document.getElementById('fire-wind');

// Pause and resume

function updatePauseButton() {
    pauseButton.textContent =
        fireSimulation.isLooping() ? 'Pause' : 'Resume';
}

pauseButton.addEventListener('click', () => {
    if (fireSimulation.isLooping()) {
        fireSimulation.noLoop();
    } else {
        fireSimulation.loop();
    }

    updatePauseButton();
});

// Reset

resetButton.addEventListener('click', () => {
    fireSimulation.resetSimulation();

    intensitySlider.value = 50;
    windSlider.value = 0;
});

// Manual intensity control

intensitySlider.addEventListener('input', () => {
    fireSimulation.setIntensity(
        Number(intensitySlider.value) / 100
    );
});

// Manual wind control

windSlider.addEventListener('input', () => {
    fireSimulation.setWind(
        Number(windSlider.value) / 100
    );
});

// Reduced-motion preference

if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    pauseButton.textContent = 'Resume';
}