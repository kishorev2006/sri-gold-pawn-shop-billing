const path = require('path');
const disk = require('@electron/asar/lib/disk');

const asarPath = path.resolve('release/win-unpacked/resources/app.asar');
console.log('Auditing ASAR file:', asarPath);

const fsAsar = disk.readFilesystemSync(asarPath);
const files = fsAsar.listFiles();
console.log('Total files inside app.asar:', files.length);

// 2. Check for scratch directory or scratch files
const scratchFiles = files.filter(f => f.toLowerCase().includes('scratch'));
console.log('Scratch files inside app.asar count:', scratchFiles.length);

// 3. Check for .sqlite database files
const sqliteFiles = files.filter(f => f.toLowerCase().endsWith('.sqlite'));
console.log('SQLite database files inside app.asar count:', sqliteFiles.length);

// 4. Check for test files
const testFiles = files.filter(f => f.toLowerCase().includes('.test.'));
console.log('Test files inside app.asar count:', testFiles.length);

// 5. Inspect connection.js inside app.asar
const connFile = files.find(f => f.includes('connection.js'));
const connObj = fsAsar.getFile(connFile.substr(1));
const connContent = disk.readFileSync(fsAsar, connFile.substr(1), connObj).toString('utf8');
const hasScratchMkdir = connContent.includes('fs.mkdirSync(scratchDir');
const hasScratchAtTop = connContent.includes("path.join(__dirname, '../../scratch')\n    if (!fs.existsSync(scratchDir))");
console.log('Does connection.js contain scratchDir mkdirSync?:', hasScratchMkdir);
console.log('Does connection.js contain scratchDir mkdir at top of initDatabase?:', hasScratchAtTop);

// 6. Inspect main.js inside app.asar
const mainFile = files.find(f => f.endsWith('electron\\main.js') || f.endsWith('electron/main.js'));
const mainObj = fsAsar.getFile(mainFile.substr(1));
const mainContent = disk.readFileSync(fsAsar, mainFile.substr(1), mainObj).toString('utf8');
const hasStartupLog = mainContent.includes('logStartup');
console.log('Does main.js contain logStartup?:', hasStartupLog);

// 7. Verify dist/index.html is included
const hasDistIndex = files.some(f => f.includes('dist\\index.html') || f.includes('dist/index.html'));
console.log('Does app.asar contain dist/index.html?:', hasDistIndex);

console.log('\n--- AUDIT SUMMARY ---');
console.log('1. Scratch files excluded:      ', scratchFiles.length === 0 ? 'PASS' : 'FAIL');
console.log('2. SQLite databases excluded:   ', sqliteFiles.length === 0 ? 'PASS' : 'FAIL');
console.log('3. Test files excluded:         ', testFiles.length === 0 ? 'PASS' : 'FAIL');
console.log('4. ASAR mkdir bug eliminated:   ', (!hasScratchMkdir && !hasScratchAtTop) ? 'PASS' : 'FAIL');
console.log('5. Safe startup logging present:', hasStartupLog ? 'PASS' : 'FAIL');
console.log('6. React dist bundle present:   ', hasDistIndex ? 'PASS' : 'FAIL');
