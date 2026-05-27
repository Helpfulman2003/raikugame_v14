import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const pieces = ['wK', 'wQ', 'wR', 'wB', 'wN', 'wP', 'bK', 'bQ', 'bR', 'bB', 'bN', 'bP'];
const baseUrl = 'https://raw.githubusercontent.com/lichess-org/lila/master/public/piece/cburnett/';

const assetsDir = path.join(__dirname, 'public', 'assets');
if (!fs.existsSync(assetsDir)) {
    fs.mkdirSync(assetsDir, { recursive: true });
}

async function download() {
    for (const name of pieces) {
        try {
            const url = `${baseUrl}${name}.svg`;
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const text = await response.text();
            fs.writeFileSync(path.join(assetsDir, `${name}.svg`), text);
            console.log(`Downloaded ${name} successfully`);
        } catch (e) {
            console.error(`Failed to download ${name}`, e);
        }
    }
}

download();
