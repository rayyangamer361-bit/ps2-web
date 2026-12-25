const selectBtn = document.getElementById('select-btn');
const romInput = document.getElementById('rom-input');
const dropZone = document.getElementById('drop-zone');
const statusText = document.getElementById('status-text');
const uiContainer = document.getElementById('ui-container');
const canvas = document.getElementById('canvas');

selectBtn.addEventListener('click', () => romInput.click());

romInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) handleGameFile(e.target.files[0]);
});

dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('dragover'); });
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    if (e.dataTransfer.files.length > 0) handleGameFile(e.dataTransfer.files[0]);
});

async function handleGameFile(file) {
    statusText.innerText = `Loading ${file.name} (${(file.size / (1024**3)).toFixed(2)} GB)...`;
    
    try {
        // 1. Badi ISO file ko OPFS storage mein stream karna taake RAM crash na ho
        const root = await navigator.storage.getDirectory();
        const fileHandle = await root.getFileHandle('current_game.iso', { create: true });
        const writable = await fileHandle.createWritable();
        await file.stream().pipeTo(writable);

        statusText.innerText = "Starting PS2 Emotion Engine...";
        bootEmulator('current_game.iso');
    } catch (err) {
        statusText.innerText = "Error: " + err.message;
    }
}

function bootEmulator(isoPath) {
    uiContainer.style.display = 'none';
    canvas.hidden = false;

    // Emscripten Module Setup
    window.Module = {
        canvas: canvas,
        arguments: [isoPath],
        print: (text) => console.log("[PS2]:", text),
        printErr: (text) => console.error("[PS2 Error]:", text)
    };

    // Core WASM JS file load karna
    const script = document.createElement('script');
    script.src = 'core/Play.js';
    document.body.appendChild(script);
}
