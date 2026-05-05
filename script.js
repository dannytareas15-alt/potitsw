const viewport = document.getElementById('viewport');
const canvas = document.getElementById('canvas');
const addNoteBtn = document.getElementById('add-note-btn');
const resetCanvasBtn = document.getElementById('reset-canvas-btn');
const clearAllBtn = document.getElementById('clear-all-btn');
const noteTemplate = document.getElementById('note-template');

let notes = [];
let isPanning = false;
let startPanX, startPanY;
let canvasX = -4500, canvasY = -4500;

// Initialize
window.addEventListener('DOMContentLoaded', () => {
    loadNotes();
    updateCanvasPosition();
});

// --- CANVAS PANNING ---
viewport.addEventListener('mousedown', (e) => {
    if (e.target === viewport || e.target === canvas) {
        isPanning = true;
        startPanX = e.clientX - canvasX;
        startPanY = e.clientY - canvasY;
    }
});

window.addEventListener('mousemove', (e) => {
    if (isPanning) {
        canvasX = e.clientX - startPanX;
        canvasY = e.clientY - startPanY;
        updateCanvasPosition();
    }
});

window.addEventListener('mouseup', () => {
    isPanning = false;
});

function updateCanvasPosition() {
    canvas.style.transform = `translate(${canvasX + 4500}px, ${canvasY + 4500}px)`;
}

resetCanvasBtn.addEventListener('click', () => {
    canvasX = -4500;
    canvasY = -4500;
    updateCanvasPosition();
});

// --- NOTE MANAGEMENT ---
addNoteBtn.addEventListener('click', () => {
    // Add note in the center of the viewport
    const x = -canvasX + window.innerWidth / 2 - 125;
    const y = -canvasY + window.innerHeight / 2 - 125;
    createNote(x, y);
});

viewport.addEventListener('dblclick', (e) => {
    if (e.target === viewport || e.target === canvas) {
        const x = e.clientX - canvasX - 125;
        const y = e.clientY - canvasY - 125;
        createNote(x, y);
    }
});

clearAllBtn.addEventListener('click', () => {
    if (confirm('¿Estás seguro de que deseas borrar todas las notas?')) {
        notes = [];
        renderNotes();
        saveNotes();
    }
});

function createNote(x, y, content = '', color = 'yellow', id = Date.now()) {
    const noteObj = { id, x, y, content, color };
    notes.push(noteObj);
    addNoteToDOM(noteObj);
    saveNotes();
}

function addNoteToDOM(noteObj) {
    const clone = noteTemplate.content.cloneNode(true);
    const noteEl = clone.querySelector('.note');
    const textarea = clone.querySelector('.note-content');
    const header = clone.querySelector('.note-header');
    const deleteBtn = clone.querySelector('.delete-note-btn');
    const colorTrigger = clone.querySelector('.color-picker-trigger');
    const colorPalette = clone.querySelector('.color-palette');
    const colorOptions = clone.querySelectorAll('.color-option');

    noteEl.style.left = `${noteObj.x}px`;
    noteEl.style.top = `${noteObj.y}px`;
    noteEl.dataset.id = noteObj.id;
    noteEl.dataset.color = noteObj.color;
    textarea.value = noteObj.content;

    // Draggable Logic for Notes
    let isDragging = false;
    let currentX, currentY;

    header.addEventListener('mousedown', (e) => {
        isDragging = true;
        currentX = e.clientX;
        currentY = e.clientY;
        noteEl.classList.add('dragging');
        // Bring to front
        noteEl.style.zIndex = Date.now();
        e.stopPropagation();
    });

    window.addEventListener('mousemove', (e) => {
        if (isDragging) {
            const dx = e.clientX - currentX;
            const dy = e.clientY - currentY;
            
            const newX = parseFloat(noteEl.style.left) + dx;
            const newY = parseFloat(noteEl.style.top) + dy;
            
            noteEl.style.left = `${newX}px`;
            noteEl.style.top = `${newY}px`;
            
            currentX = e.clientX;
            currentY = e.clientY;

            // Update note object
            const note = notes.find(n => n.id === noteObj.id);
            if (note) {
                note.x = newX;
                note.y = newY;
            }
        }
    });

    window.addEventListener('mouseup', () => {
        if (isDragging) {
            isDragging = false;
            noteEl.classList.remove('dragging');
            saveNotes();
        }
    });

    // Content Update
    textarea.addEventListener('input', (e) => {
        const note = notes.find(n => n.id === noteObj.id);
        if (note) {
            note.content = e.target.value;
            saveNotes();
        }
    });

    // Delete
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notes = notes.filter(n => n.id !== noteObj.id);
        noteEl.remove();
        saveNotes();
    });

    // Color Change
    colorTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        colorPalette.classList.toggle('active');
    });

    colorOptions.forEach(opt => {
        opt.addEventListener('click', (e) => {
            const newColor = opt.dataset.color;
            noteEl.dataset.color = newColor;
            const note = notes.find(n => n.id === noteObj.id);
            if (note) {
                note.color = newColor;
                saveNotes();
            }
            colorPalette.classList.remove('active');
            e.stopPropagation();
        });
    });

    // Close palette when clicking outside
    document.addEventListener('click', () => {
        colorPalette.classList.remove('active');
    });

    canvas.appendChild(noteEl);
}

// --- PERSISTENCE ---
function saveNotes() {
    localStorage.setItem('nebula-notes', JSON.stringify(notes));
}

function loadNotes() {
    const saved = localStorage.getItem('nebula-notes');
    if (saved) {
        notes = JSON.parse(saved);
        renderNotes();
    } else {
        // Create a welcome note if empty
        createNote(4600, 4600, '¡Bienvenido a Nebula Notes! \n\n- Haz doble clic para crear notas.\n- Arrastra el fondo para moverte.\n- Cambia los colores arriba a la izquierda de cada nota.', 'blue');
    }
}

function renderNotes() {
    // Clear DOM canvas
    const existingNotes = canvas.querySelectorAll('.note');
    existingNotes.forEach(n => n.remove());
    
    // Re-add from notes array
    notes.forEach(note => addNoteToDOM(note));
}
