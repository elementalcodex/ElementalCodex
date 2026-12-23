// A DOM cursor stays outside the artwork and is visible only during keyboard use.
function enableCanvasKeyboard(canvas, width, height, step, activate, move = () => {}) {
    const parent = canvas.parentElement;
    const cursor = document.createElement('span');
    cursor.className = 'element-page__keyboard-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.hidden = true;
    parent.appendChild(cursor);
    canvas.tabIndex = 0;
    canvas.setAttribute('aria-label', 'Interactive simulation');
    canvas.setAttribute('aria-describedby', 'keyboard-instructions');
    let x = Math.floor(width / (2 * step)) * step + step / 2;
    let y = Math.floor(height / (2 * step)) * step + step / 2;
    function show() {
        cursor.hidden = false;
        cursor.style.left = `${100 * x / width}%`;
        cursor.style.top = `${100 * y / height}%`;
    }
    canvas.addEventListener('focus', show);
    canvas.addEventListener('blur', () => { cursor.hidden = true; });
    canvas.addEventListener('pointerdown', () => { cursor.hidden = true; });
    canvas.addEventListener('keydown', event => {
        const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
        const direction = directions[event.key];
        if (direction) {
            event.preventDefault();
            const oldX = x, oldY = y;
            x = Math.max(step / 2, Math.min(width - step / 2, x + direction[0] * step));
            y = Math.max(step / 2, Math.min(height - step / 2, y + direction[1] * step));
            move(x - oldX, y - oldY);
            show();
        } else if (event.key === ' ' || event.key === 'Enter') {
            event.preventDefault();
            show();
            if (!event.repeat) activate(x, y);
        }
    });
}
