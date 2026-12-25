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
    statusText.innerText = `Reading ${file.name} (${(file.size / (1024 * 1024)).toFixed(1)} MB)...`;

    try {
        const arrayBuffer = await file.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        const fileName = "/" + file.name.replace(/\s+/g, '_');

        statusText.innerText = "Booting PS2 Engine...";
        bootEmulator(fileName, uint8Array);
    } catch (err) {
        statusText.innerText = "Error reading file: " + err.message;
    }
}

function bootEmulator(fileName, fileData) {
    uiContainer.style.display = 'none';
    canvas.hidden = false;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    window.Module = {
        canvas: canvas,
        locateFile: function(path) {
            return path;
        },
        preRun: [function() {
            FS.writeFile(fileName, fileData);
        }],
        arguments: [fileName],
        print: (text) => console.log("[PS2]:", text),
        printErr: (text) => console.error("[PS2 Error]:", text)
    };

    const script = document.createElement('script');
    script.src = 'Play.js';
    document.body.appendChild(script);
}
