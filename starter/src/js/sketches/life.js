function createLifeSketch(options = {}) {
    return p => {
        const width = options.width ?? 680, height = options.height ?? 380;
        const cellSize = 5, cols = Math.floor(width / cellSize), rows = Math.floor(height / cellSize);
        const size = cols * rows;
        let current = new Uint16Array(size), next = new Uint16Array(size);
        let generation = 0, population = 0, accumulator = 0;
        const defaults = {speed:12,density:0.30,brush:1,rules:'conway',palette:'genesis'};
        let settings = {...defaults}, initialSeed = 12, initialScene = {type:'random'};
        let mode = 'paint', selected = 'block', preview = null;
        let activePointer = null, lastCell = null, paintAlive = true;
        const ruleSystems = Object.fromEntries(Object.entries({conway:[[3],[2,3]],highlife:[[3,6],[2,3]],seeds:[[2],[]],daynight:[[3,6,7,8],[3,4,6,7,8]],replicator:[[1,3,5,7],[1,3,5,7]]}).map(([key,[b,s]])=>[key,{birth:new Set(b),survival:new Set(s)}]));
        const palettes = {genesis:['#b9f7a8','#61bdb4','#419c70','#d4b56d'],alien:['#efff8c','#b7ef39','#8549c8','#ed49aa'],cybernetic:['#d5ffff','#36d9ff','#3366ce','#c9aaff'],gold:['#fff4c2','#e7c46a','#b37b32','#aa6338']};
        const organisms = {block:[[0,0],[1,0],[0,1],[1,1]],blinker:[[0,0],[1,0],[2,0]],glider:[[1,0],[2,1],[0,2],[1,2],[2,2]],rpentomino:[[1,0],[2,0],[0,1],[1,1],[1,2]],acorn:[[1,0],[3,1],[0,2],[1,2],[4,2],[5,2],[6,2]],spaceship:[[1,0],[4,0],[0,1],[0,2],[4,2],[0,3],[1,3],[2,3],[3,3]]};
        const wrap = (n,m) => ((n % m) + m) % m;
        function notifySceneChange(){ options.onSceneChange?.(); }
        function clearField(){current.fill(0);next.fill(0);generation=population=accumulator=0;}
        function randomizeField(){for(let i=0;i<size;i++) current[i]=p.random()<settings.density?1:0;}
        // Both preview and placement use identical wrapped coordinates.
        function patternCells(name, center){
            const pattern=organisms[name]; if(!pattern)return [];
            const w=Math.max(...pattern.map(c=>c[0]))+1, h=Math.max(...pattern.map(c=>c[1]))+1;
            const x=center?center.x-Math.floor(w/2):Math.floor((cols-w)/2);
            const y=center?center.y-Math.floor(h/2):Math.floor((rows-h)/2);
            return pattern.map(([dx,dy])=>[wrap(x+dx,cols),wrap(y+dy,rows)]);
        }
        function placeOrganism(name,center){for(const [x,y] of patternCells(name,center)) if(!current[x+y*cols])current[x+y*cols]=1;}
        function updateGeneration(){
            const rules=ruleSystems[settings.rules];
            for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
                let count=0;const i=x+y*cols,age=current[i];
                for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(dx||dy)count+=current[wrap(x+dx,cols)+wrap(y+dy,rows)*cols]>0?1:0;
                next[i]=age?(rules.survival.has(count)?Math.min(age+1,65535):0):(rules.birth.has(count)?1:0);
            }
            [current,next]=[next,current];generation++;
        }
        function renderLife(showPreview=true){
            p.background('#0b132b');p.noStroke();population=0;
            const palette=palettes[settings.palette];
            for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
                const age=current[x+y*cols];if(!age)continue;population++;
                p.fill(palette[age>=15?3:age>=5?2:age>=2?1:0]);p.rect(x*cellSize,y*cellSize,cellSize-1,cellSize-1);
            }
            if(showPreview&&mode==='place'&&preview){
                p.fill(97,189,180,145);p.stroke(245,240,223,220);p.strokeWeight(0.7);
                for(const [x,y] of patternCells(selected,preview))p.rect(x*cellSize,y*cellSize,cellSize-1,cellSize-1);
                p.noStroke();
            }
        }
        function restartScene(){clearField();p.randomSeed(initialSeed);if(initialScene.type==='random')randomizeField();else if(initialScene.type==='organism')placeOrganism(initialScene.organism);renderLife();}
        p.loadPreset=preset=>{settings={...defaults,...preset.settings};initialSeed=Number.isFinite(preset.seed)?preset.seed:12;initialScene={...preset.scene};restartScene();};
        p.restartSimulation=restartScene;
        p.randomizePopulation=()=>{clearField();randomizeField();renderLife();notifySceneChange();};
        p.clearPopulation=()=>{clearField();renderLife();notifySceneChange();};
        p.nextGeneration=()=>{accumulator=0;updateGeneration();renderLife();};
        p.setSpeed=v=>settings.speed=v;p.setDensity=v=>settings.density=v;p.setBrush=v=>settings.brush=v;
        p.setRules=v=>{if(ruleSystems[v])settings.rules=v;};
        p.setPalette=v=>{if(palettes[v]){settings.palette=v;renderLife();}};
        p.setInteractionMode=v=>{mode=v==='place'?'place':'paint';preview=null;activePointer=null;lastCell=null;renderLife();};
        p.setOrganism=v=>{if(organisms[v]){selected=v;renderLife();}};
        p.captureArtwork=filename=>{renderLife(false);p.saveCanvas(filename,'png');renderLife();};
        p.getStats=()=>({generation,population});
        function getCell(event){const r=event.currentTarget.getBoundingClientRect();return {x:p.constrain(Math.floor((event.clientX-r.left)*width/r.width/cellSize),0,cols-1),y:p.constrain(Math.floor((event.clientY-r.top)*height/r.height/cellSize),0,rows-1)};}
        function paintCell(x,y,alive){const radius=Math.floor(settings.brush/2);for(let dy=-radius;dy<=radius;dy++)for(let dx=-radius;dx<=radius;dx++){const nx=x+dx,ny=y+dy;if(nx<0||nx>=cols||ny<0||ny>=rows)continue;const i=nx+ny*cols;if(alive){if(!current[i])current[i]=1;}else current[i]=0;}}
        function paintLine(a,b,alive){const dx=b.x-a.x,dy=b.y-a.y,n=Math.max(Math.abs(dx),Math.abs(dy),1);for(let i=0;i<=n;i++)paintCell(Math.round(a.x+dx*i/n),Math.round(a.y+dy*i/n),alive);}
        p.setup=()=>{
            const canvas=p.createCanvas(width,height);p.pixelDensity(1);p.frameRate(60);
            enableCanvasKeyboard(canvas.elt, width, height, cellSize, (x, y) => {
                const cell = {x: Math.floor(x / cellSize), y: Math.floor(y / cellSize)};
                preview = null;
                if (mode === 'place') placeOrganism(selected, cell);
                else paintCell(cell.x, cell.y, !current[cell.x + cell.y * cols]);
                notifySceneChange();
                renderLife();
            }, () => { preview = null; if (!p.isLooping()) renderLife(); });
            canvas.elt.addEventListener('pointerdown',event=>{
                if(event.button!==0||activePointer!==null)return;
                const cell=getCell(event);
                if(mode==='place'){preview=event.pointerType==='mouse'?cell:null;placeOrganism(selected,cell);notifySceneChange();renderLife();return;}
                activePointer=event.pointerId;canvas.elt.setPointerCapture(event.pointerId);paintAlive=!current[cell.x+cell.y*cols];paintCell(cell.x,cell.y,paintAlive);lastCell=cell;notifySceneChange();if(!p.isLooping())renderLife();
            });
            canvas.elt.addEventListener('pointermove',event=>{
                if(mode==='place'){if(event.pointerType==='mouse'){preview=getCell(event);renderLife();}return;}
                if(event.pointerId!==activePointer)return;const cell=getCell(event);paintLine(lastCell,cell,paintAlive);lastCell=cell;if(!p.isLooping())renderLife();
            });
            canvas.elt.addEventListener('pointerleave',()=>{preview=null;if(!p.isLooping())renderLife();});
            function endPointer(event){if(event.pointerId===activePointer){activePointer=null;lastCell=null;}}
            for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.elt.addEventListener(type,endPointer);
            restartScene();if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)p.noLoop();
        };
        p.draw=()=>{accumulator+=Math.min(p.deltaTime,100)/1000*settings.speed;while(accumulator>=1){updateGeneration();accumulator--;}renderLife();};
    };
}
