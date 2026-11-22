const fs = require('fs');
const path = require('path');
const { app } = require('electron');

app.whenReady().then(() => {
  const asarDir = path.resolve('release/win-unpacked/resources/app.asar');

  console.log('--- PACKAGED ASAR AUDIT ---');
  console.log('Root files in app.asar:', fs.readdirSync(asarDir));
  console.log('Dist in app.asar:', fs.readdirSync(path.join(asarDir, 'dist')));
  console.log('Dist assets in app.asar:', fs.readdirSync(path.join(asarDir, 'dist', 'assets')));
  console.log('Electron in app.asar:', fs.readdirSync(path.join(asarDir, 'electron')));
  
  const hasScratch = fs.existsSync(path.join(asarDir, 'scratch'));
  console.log('Scratch folder in app.asar (must be FALSE):', hasScratch);
  
  console.log('Package.json in app.asar:', fs.existsSync(path.join(asarDir, 'package.json')));

  // Read connection.js inside app.asar directly
  const connPath = path.join(asarDir, 'electron', 'database', 'connection.js');
  const connContent = fs.readFileSync(connPath, 'utf8');
  const hasScratchMkdir = connContent.includes('fs.mkdirSync(scratchDir');
  console.log('Has scratchDir mkdir in packaged connection.js (must be FALSE):', hasScratchMkdir);

  // Check if any .sqlite file exists inside asar
  let hasSqlite = false;
  function searchSqlite(dir) {
    for (const item of fs.readdirSync(dir)) {
      const full = path.join(dir, item);
      const stat = fs.statSync(full);
      if (stat.isDirectory()) {
        searchSqlite(full);
      } else if (item.endsWith('.sqlite')) {
        hasSqlite = true;
      }
    }
  }
  searchSqlite(asarDir);
  console.log('Any .sqlite databases in app.asar (must be FALSE):', hasSqlite);
  console.log('--- END AUDIT ---');

  app.quit();
});
