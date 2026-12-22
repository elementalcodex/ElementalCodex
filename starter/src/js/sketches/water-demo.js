
const presetInput =
    document.getElementById('water-preset');

const presetDescription =
    document.getElementById('water-preset-description');

const reloadButton =
    document.getElementById('water-load-preset');

const paletteInput =
    document.getElementById('water-palette');

const pauseButton =
    document.getElementById('water-pause');

const restartButton =
    document.getElementById('water-restart');

const clearButton =
    document.getElementById('water-clear');

const captureButton =
    document.getElementById('water-capture');

const rippleButton =
    document.getElementById('water-ripple');

let presets = [];
let activePresetId = 'default';
let sceneModified = false;

const defaults = {
    amplitude: 180,
    radius: 5,
    speed: 1,
    damping: 0.985,
    palette: 'bioluminescence'
};

let currentSettings = { ...defaults };

const parameters = [
    {
        name: 'amplitude',
        method: 'setAmplitude',
        decimals: 0
    },
    {
        name: 'radius',
        method: 'setRadius',
        decimals: 0
    },
    {
        name: 'speed',
        method: 'setSpeed',
        decimals: 1
    },
    {
        name: 'damping',
        method: 'setDamping',
        decimals: 3
    }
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

const waterSimulation = new p5(
    createWaterSketch({
        width: 680,
        height: 380,
        onSceneChange: markSceneModified
    }),
    'water-canvas'
);

function updatePauseButton() {
    pauseButton.textContent =
        waterSimulation.isLooping()
            ? 'Pause'
            : 'Resume';
}

function updateControlValues(settings) {
    for (const parameter of parameters) {
        const input = document.getElementById(
            `water-${parameter.name}`
        );

        const output = document.getElementById(
            `water-${parameter.name}-value`
        );

        const value = settings[parameter.name];

        input.value = value;

        output.textContent =
            Number(value).toFixed(parameter.decimals);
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

    waterSimulation.loadPreset(preset);

    updateControlValues(currentSettings);
    updatePresetStatus();
    updatePauseButton();
}

async function loadPresets() {
    try {
        const response = await fetch(
            '../js/presets/water-presets.json'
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
            'Unable to load Water presets:',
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
        `water-${parameter.name}`
    );

    const output = document.getElementById(
        `water-${parameter.name}-value`
    );

    input.addEventListener('input', () => {
        const value = Number(input.value);

        currentSettings[parameter.name] = value;

        waterSimulation[parameter.method](value);

        output.textContent =
            value.toFixed(parameter.decimals);

        updatePresetStatus();
    });
}

paletteInput.addEventListener('change', () => {
    currentSettings.palette = paletteInput.value;

    waterSimulation.setPalette(paletteInput.value);

    updatePresetStatus();
});

pauseButton.addEventListener('click', () => {
    if (waterSimulation.isLooping()) {
        waterSimulation.noLoop();
    } else {
        waterSimulation.loop();
    }

    updatePauseButton();
});

rippleButton.addEventListener('click', () => {
    waterSimulation.createRipple();
});

restartButton.addEventListener('click', () => {
    waterSimulation.restartSimulation();

    sceneModified = false;

    updatePresetStatus();
    updatePauseButton();
});

clearButton.addEventListener('click', () => {
    waterSimulation.clearSimulation();

    markSceneModified();
});

captureButton.addEventListener('click', () => {
    const timestamp = new Date()
        .toISOString()
        .replace(/[:.]/g, '-');

    waterSimulation.saveCanvas(
        `elementalcodex-water-${timestamp}`,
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
