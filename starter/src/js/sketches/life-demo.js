
const presetInput =
    document.getElementById('life-preset');

const presetDescription =
    document.getElementById('life-preset-description');

const reloadButton =
    document.getElementById('life-load-preset');

const pauseButton =
    document.getElementById('life-pause');

const restartButton =
    document.getElementById('life-restart');

const stepButton =
    document.getElementById('life-step');

const clearButton =
    document.getElementById('life-clear');

const captureButton =
    document.getElementById('life-capture');

const randomizeButton =
    document.getElementById('life-randomize');

const insertButton =
    document.getElementById('life-insert');

const rulesInput =
    document.getElementById('life-rules');

const paletteInput =
    document.getElementById('life-palette');

const organismInput =
    document.getElementById('life-organism');

const generationOutput =
    document.getElementById('life-generation');

const populationOutput =
    document.getElementById('life-population');

let presets = [];
let activePresetId = 'default';
let sceneModified = false;

const defaults = {
    speed: 12,
    density: 0.30,
    brush: 1,
    rules: 'conway',
    palette: 'genesis'
};

let currentSettings = { ...defaults };

const parameters = [
    {
        name: 'speed',
        method: 'setSpeed',
        fromInput: value => Number(value),
        toInput: value => value,
        format: value => `${value}`
    },
    {
        name: 'density',
        method: 'setDensity',
        fromInput: value => Number(value) / 100,
        toInput: value => Math.round(value * 100),
        format: value => `${Math.round(value * 100)}%`
    },
    {
        name: 'brush',
        method: 'setBrush',
        fromInput: value => Number(value),
        toInput: value => value,
        format: value => `${value} × ${value}`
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

const lifeSimulation = new p5(
    createLifeSketch({
        width: 680,
        height: 380,
        onSceneChange: markSceneModified
    }),
    'life-canvas'
);

function updatePauseButton() {
    pauseButton.textContent =
        lifeSimulation.isLooping()
            ? 'Pause'
            : 'Resume';
}

function updateStats() {
    const stats = lifeSimulation.getStats();

    generationOutput.textContent =
        stats.generation.toLocaleString();

    populationOutput.textContent =
        stats.population.toLocaleString();
}

function pauseSimulation() {
    lifeSimulation.noLoop();

    updatePauseButton();
}

function updateControlValues(settings) {
    for (const parameter of parameters) {
        const input = document.getElementById(
            `life-${parameter.name}`
        );

        const output = document.getElementById(
            `life-${parameter.name}-value`
        );

        const value = settings[parameter.name];

        input.value = parameter.toInput(value);

        output.textContent = parameter.format(value);
    }

    rulesInput.value = settings.rules;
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

    lifeSimulation.loadPreset(preset);

    if (preset.scene.type === 'organism') {
        organismInput.value = preset.scene.organism;
    }

    updateControlValues(currentSettings);
    updatePresetStatus();
    updatePauseButton();
    updateStats();
}

async function loadPresets() {
    try {
        const response = await fetch(
            '../js/presets/life-presets.json'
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
            'Unable to load Life presets:',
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
        `life-${parameter.name}`
    );

    const output = document.getElementById(
        `life-${parameter.name}-value`
    );

    input.addEventListener('input', () => {
        const value =
            parameter.fromInput(input.value);

        currentSettings[parameter.name] = value;

        lifeSimulation[parameter.method](value);

        output.textContent =
            parameter.format(value);

        updatePresetStatus();
    });
}

rulesInput.addEventListener('change', () => {
    currentSettings.rules = rulesInput.value;

    lifeSimulation.setRules(rulesInput.value);

    updatePresetStatus();
});

paletteInput.addEventListener('change', () => {
    currentSettings.palette = paletteInput.value;

    lifeSimulation.setPalette(paletteInput.value);

    updatePresetStatus();
});

pauseButton.addEventListener('click', () => {
    if (lifeSimulation.isLooping()) {
        lifeSimulation.noLoop();
    } else {
        lifeSimulation.loop();
    }

    updatePauseButton();
});

restartButton.addEventListener('click', () => {
    lifeSimulation.restartSimulation();

    sceneModified = false;

    updatePresetStatus();
    updatePauseButton();
    updateStats();
});

stepButton.addEventListener('click', () => {
    pauseSimulation();

    lifeSimulation.nextGeneration();

    updateStats();
});

clearButton.addEventListener('click', () => {
    pauseSimulation();

    lifeSimulation.clearPopulation();

    updateStats();
});

randomizeButton.addEventListener('click', () => {
    lifeSimulation.randomizePopulation();

    updateStats();
});

insertButton.addEventListener('click', () => {
    pauseSimulation();

    lifeSimulation.insertOrganism(
        organismInput.value
    );

    updateStats();
});

captureButton.addEventListener('click', () => {
    const timestamp = new Date()
        .toISOString()
        .replace(/[:.]/g, '-');

    lifeSimulation.saveCanvas(
        `elementalcodex-life-${timestamp}`,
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

setInterval(updateStats, 150);

loadPresets();
