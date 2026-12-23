
const presetInput =
    document.getElementById('fire-preset');

const presetDescription =
    document.getElementById('fire-preset-description');

const reloadButton =
    document.getElementById('fire-load-preset');

const paletteInput =
    document.getElementById('fire-palette');

const pauseButton =
    document.getElementById('fire-pause');

const restartButton =
    document.getElementById('fire-restart');

const clearButton =
    document.getElementById('fire-clear');

const captureButton =
    document.getElementById('fire-capture');

const createButton =
    document.getElementById('fire-create');

const defaultsButton =
    document.getElementById('fire-defaults');

let presets = [];
let activePresetId = 'default';
let sceneModified = false;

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

let currentSettings = { ...defaults };

const parameters = [
    { name: 'intensity', suffix: '%' },
    { name: 'wind', suffix: '' },
    { name: 'turbulence', suffix: '%' },
    { name: 'size', suffix: '%' },
    { name: 'lifespan', suffix: '%' },
    { name: 'buoyancy', suffix: '%' },
    { name: 'persistence', suffix: '%' }
];

function getActivePreset() {
    return presets.find(
        preset => preset.id === activePresetId
    );
}

function updatePresetStatus() {
    const preset = getActivePreset();

    if (!preset) return;

    const settingsModified = Object.keys(defaults).some(
        key => currentSettings[key] !== preset.settings[key]
    );

    const modified = settingsModified || sceneModified;

    for (const option of presetInput.options) {
        const item = presets.find(
            preset => preset.id === option.value
        );

        if (!item) continue;

        option.textContent = item.name;

        if (item.id === activePresetId && modified) {
            option.textContent += ' (Modified)';
        }
    }

    presetInput.value = activePresetId;

    presetDescription.textContent =
        preset.description +
        (modified ? ' — Modified configuration.' : '');
}

function markSceneModified() {
    sceneModified = true;
    updatePresetStatus();
}

const fireSimulation = new p5(
    createFireSketch({
        width: 680,
        height: 380,
        onSceneChange: markSceneModified
    }),
    'fire-canvas'
);

function updatePauseButton() {
    pauseButton.textContent =
        fireSimulation.isLooping()
            ? 'Pause'
            : 'Resume';
}

function updateControlValues(settings) {
    for (const parameter of parameters) {
        const input = document.getElementById(
            `fire-${parameter.name}`
        );

        const output = document.getElementById(
            `fire-${parameter.name}-value`
        );

        const value = settings[parameter.name];

        input.value = value;

        output.textContent =
            `${value}${parameter.suffix}`;
    }

    paletteInput.value = settings.palette;
}

function applyPreset(id) {
    const preset = presets.find(
        item => item.id === id
    );

    if (!preset) return;

    activePresetId = preset.id;
    sceneModified = false;

    currentSettings = {
        ...defaults,
        ...preset.settings
    };

    fireSimulation.loadPreset(preset);

    updateControlValues(currentSettings);
    updatePresetStatus();
    updatePauseButton();
}

async function loadPresets() {
    try {
        const response = await fetch(
            '../js/presets/fire-presets.json'
        );

        if (!response.ok) {
            throw new Error(
                `HTTP error: ${response.status}`
            );
        }

        presets = await response.json();

        presetInput.replaceChildren();

        for (const preset of presets) {
            const option =
                document.createElement('option');

            option.value = preset.id;
            option.textContent = preset.name;

            presetInput.appendChild(option);
        }

        presetInput.disabled = false;
        reloadButton.disabled = false;

        updatePresetStatus();

    } catch (error) {
        console.error(
            'Unable to load Fire presets:',
            error
        );

        presetInput.disabled = true;
        reloadButton.disabled = true;

        presetDescription.textContent =
            'Presets are unavailable. Manual controls remain active.';
    }
}

presetInput.addEventListener('change', () => {
    applyPreset(presetInput.value);
});

reloadButton.addEventListener('click', () => {
    applyPreset(activePresetId);
});

for (const parameter of parameters) {
    const input = document.getElementById(
        `fire-${parameter.name}`
    );

    const output = document.getElementById(
        `fire-${parameter.name}-value`
    );

    input.addEventListener('input', () => {
        const value = Number(input.value);

        currentSettings[parameter.name] = value;

        fireSimulation.setParameter(
            parameter.name,
            value
        );

        output.textContent =
            `${value}${parameter.suffix}`;

        updatePresetStatus();
    });
}

paletteInput.addEventListener('change', () => {
    currentSettings.palette = paletteInput.value;

    fireSimulation.setPalette(paletteInput.value);

    updatePresetStatus();
});

pauseButton.addEventListener('click', () => {
    if (fireSimulation.isLooping()) {
        fireSimulation.noLoop();
    } else {
        fireSimulation.loop();
    }

    updatePauseButton();
});

restartButton.addEventListener('click', () => {
    fireSimulation.restartSimulation();

    sceneModified = false;

    updatePresetStatus();
    updatePauseButton();
});

clearButton.addEventListener('click', () => {
    fireSimulation.clearFire();

    markSceneModified();
});

createButton.addEventListener('click', () => {
    fireSimulation.createFire();
});

defaultsButton.addEventListener('click', () => {
    fireSimulation.restoreDefaults();

    currentSettings = { ...defaults };

    updateControlValues(currentSettings);
    updatePresetStatus();
});

captureButton.addEventListener('click', () => {
    const timestamp = new Date()
        .toISOString()
        .replace(/[:.]/g, '-');

    fireSimulation.saveCanvas(
        `elementalcodex-fire-${timestamp}`,
        'png'
    );
});

if (
    window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches
) {
    pauseButton.textContent = 'Resume';
}

updateControlValues(currentSettings);

loadPresets();
