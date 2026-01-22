// Matriz de Referência 64x64 para "Nuvem (Nublado)"
const CLOUD_REFERENCE = generateCloudMatrix(64);

const fileInput = document.getElementById('fileInput');
const mainCanvas = document.getElementById('mainCanvas');
const ctx = mainCanvas.getContext('2d');
const procCanvas = document.getElementById('processCanvas');
const pCtx = procCanvas.getContext('2d');
const previewCanvas = document.getElementById('previewCanvas');
const pvCtx = previewCanvas.getContext('2d');

// Ajustar tamanho visual do preview
previewCanvas.width = 64;
previewCanvas.height = 64;

fileInput.addEventListener('change', (e) => {
    const reader = new FileReader();
    reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
            ctx.clearRect(0, 0, 300, 300);
            ctx.drawImage(img, 0, 0, 300, 300);
            processAndCompare();
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(e.target.files[0]);
});

function processAndCompare() {
    // 1. Redimensionar para 64x64
    pCtx.drawImage(mainCanvas, 0, 0, 64, 64);
    
    // 2. Extrair matriz A (imagem do usuário) em escala de cinza
    const imgData = pCtx.getImageData(0, 0, 64, 64).data;
    const matrixA = [];
    for (let i = 0; i < imgData.length; i += 4) {
        // Escala de cinza normalizada [0, 1]
        const gray = (imgData[i] * 0.299 + imgData[i+1] * 0.587 + imgData[i+2] * 0.114) / 255;
        matrixA.push(gray);
    }

    // Mostrar preview
    pvCtx.drawImage(procCanvas, 0, 0);

    // 3. Cálculo: Similaridade via Produto Interno do Traço <A, B> = Tr(B^T * A)
    const similarity = calculateTraceSimilarity(matrixA, CLOUD_REFERENCE);
    
    updateUI(similarity);
}

function calculateTraceSimilarity(A, B) {
    let dotProduct = 0; // Tr(B^T * A)
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < A.length; i++) {
        dotProduct += A[i] * B[i];
        normA += A[i] * A[i];
        normB += B[i] * B[i];
    }

    if (normA === 0 || normB === 0) return 0;
    // Retornamos a similaridade de cosseno baseada no produto interno do traço
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

function generateCloudMatrix(size) {
    const m = [];
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            // Define uma nuvem como uma massa elíptica central
            const dx = (x - size/2) / (size/2.5);
            const dy = (y - size/2.5) / (size/5);
            const dist = dx*dx + dy*dy;
            m.push(dist < 1 ? 0.8 : 0);
        }
    }
    return m;
}

function updateUI(sim) {
    document.getElementById('results').classList.remove('hidden');
    const score = Math.round(sim * 100);
    document.getElementById('confidence').innerText = score + "%";
    document.getElementById('bar').style.width = score + "%";
}