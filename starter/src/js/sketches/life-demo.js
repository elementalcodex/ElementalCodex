const byId = name => document.getElementById(`life-${name}`);
const presetInput=byId('preset'), presetDescription=byId('preset-description'), reloadButton=byId('load-preset');
const pauseButton=byId('pause'), modeInput=byId('mode'), organismInput=byId('organism');
const rulesInput=byId('rules'), paletteInput=byId('palette');
const defaults={speed:12,density:0.30,brush:1,rules:'conway',palette:'genesis'};
let presets=[], activePresetId='default', sceneModified=false, currentSettings={...defaults};
const parameters=[
    {name:'speed',method:'setSpeed',from:v=>Number(v),to:v=>v,format:v=>`${v}`},
    {name:'density',method:'setDensity',from:v=>Number(v)/100,to:v=>Math.round(v*100),format:v=>`${Math.round(v*100)}%`},
    {name:'brush',method:'setBrush',from:v=>Number(v),to:v=>v,format:v=>`${v} × ${v}`}
];
function updatePresetStatus(){
    const preset=presets.find(p=>p.id===activePresetId);if(!preset)return;
    const modified=sceneModified||Object.keys(defaults).some(k=>currentSettings[k]!==preset.settings[k]);
    for(const option of presetInput.options){const item=presets.find(p=>p.id===option.value);if(item)option.textContent=item.name+(item.id===activePresetId&&modified?' (Modified)':'');}
    presetInput.value=activePresetId;presetDescription.textContent=preset.description+(modified?' — Modified configuration.':'');
}
function markSceneModified(){sceneModified=true;updatePresetStatus();}
const lifeSimulation=new p5(createLifeSketch({width:680,height:380,onSceneChange:markSceneModified}),'life-canvas');
function updatePauseButton(){pauseButton.textContent=lifeSimulation.isLooping()?'Pause':'Resume';}
function updateStats(){const s=lifeSimulation.getStats();byId('generation').textContent=s.generation.toLocaleString();byId('population').textContent=s.population.toLocaleString();}
function pauseSimulation(){lifeSimulation.noLoop();updatePauseButton();}
function setMode(mode){
    if(mode==='place')pauseSimulation();
    modeInput.value=mode;lifeSimulation.setInteractionMode(mode);
    byId('instructions').textContent=mode==='place'?'Click or tap the canvas to place the selected organism. Place multiple copies, or press Escape to return to painting.':'Pause to create your own organisms. Click or drag to paint living cells. Begin on a living cell to erase cells.';
}
function updateControlValues(){for(const param of parameters){const value=currentSettings[param.name];byId(param.name).value=param.to(value);byId(`${param.name}-value`).textContent=param.format(value);}rulesInput.value=currentSettings.rules;paletteInput.value=currentSettings.palette;}
function applyPreset(id){const preset=presets.find(p=>p.id===id);if(!preset)return;activePresetId=id;sceneModified=false;currentSettings={...defaults,...preset.settings};setMode('paint');lifeSimulation.loadPreset(preset);if(preset.scene.type==='organism')organismInput.value=preset.scene.organism;lifeSimulation.setOrganism(organismInput.value);updateControlValues();updatePresetStatus();updatePauseButton();updateStats();}
async function loadPresets(){try{const response=await fetch('../js/presets/life-presets.json');if(!response.ok)throw new Error(`HTTP error: ${response.status}`);presets=await response.json();presetInput.replaceChildren();for(const preset of presets){const option=document.createElement('option');option.value=preset.id;option.textContent=preset.name;presetInput.appendChild(option);}presetInput.disabled=reloadButton.disabled=false;updatePresetStatus();}catch(error){console.error('Unable to load Life presets:',error);presetInput.disabled=reloadButton.disabled=true;presetDescription.textContent='Presets are unavailable. Manual controls remain active.';}}
presetInput.addEventListener('change',()=>applyPreset(presetInput.value));reloadButton.addEventListener('click',()=>applyPreset(activePresetId));
for(const param of parameters)byId(param.name).addEventListener('input',()=>{const value=param.from(byId(param.name).value);currentSettings[param.name]=value;lifeSimulation[param.method](value);byId(`${param.name}-value`).textContent=param.format(value);updatePresetStatus();});
rulesInput.addEventListener('change',()=>{currentSettings.rules=rulesInput.value;lifeSimulation.setRules(rulesInput.value);updatePresetStatus();});
paletteInput.addEventListener('change',()=>{currentSettings.palette=paletteInput.value;lifeSimulation.setPalette(paletteInput.value);updatePresetStatus();});
modeInput.addEventListener('change',()=>setMode(modeInput.value));
organismInput.addEventListener('change',()=>lifeSimulation.setOrganism(organismInput.value));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&modeInput.value==='place'&&event.target.closest('#life-canvas, #life-mode, #life-organism')){setMode('paint');}});
pauseButton.addEventListener('click',()=>{if(lifeSimulation.isLooping())pauseSimulation();else{setMode('paint');lifeSimulation.loop();updatePauseButton();}});
byId('restart').addEventListener('click',()=>{setMode('paint');lifeSimulation.restartSimulation();sceneModified=false;updatePresetStatus();updatePauseButton();updateStats();});
byId('step').addEventListener('click',()=>{pauseSimulation();setMode('paint');lifeSimulation.nextGeneration();updateStats();});
byId('clear').addEventListener('click',()=>{pauseSimulation();lifeSimulation.clearPopulation();updateStats();});
byId('randomize').addEventListener('click',()=>{lifeSimulation.randomizePopulation();updateStats();});
byId('capture').addEventListener('click',()=>lifeSimulation.captureArtwork(`elementalcodex-life-${new Date().toISOString().replace(/[:.]/g,'-')}`));
if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)pauseButton.textContent='Resume';
updateControlValues();setInterval(updateStats,150);loadPresets();
