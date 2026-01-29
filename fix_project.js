const fs = require('fs');
const path = require('path');

const projectPath = path.join(__dirname, 'WaterTimeApp');
const oldName = 'HelloWorld';
const newName = 'WaterTimeApp';
const oldPkg = 'helloworld';
const newPkg = 'watertimeapp';

function replaceInFile(filePath) {
    if (!fs.existsSync(filePath)) return;
    try {
        let content = fs.readFileSync(filePath, 'utf8');
        // 简单的全局替换
        let newContent = content.replace(new RegExp(oldName, 'g'), newName)
                                .replace(new RegExp(oldPkg, 'g'), newPkg);
        if (content !== newContent) {
            fs.writeFileSync(filePath, newContent, 'utf8');
            console.log(`Updated ${filePath}`);
        }
    } catch (e) {
        console.error(`Error processing ${filePath}:`, e.message);
    }
}

function walkDir(dir) {
    if (!fs.existsSync(dir)) return;
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const filePath = path.join(dir, file);
        if (fs.statSync(filePath).isDirectory()) {
            if (file === '.git' || file === 'node_modules' || file === 'Pods' || file === 'build') continue;
            walkDir(filePath);
        } else {
            if (['.png', '.jar', '.keystore', '.lock'].some(ext => file.endsWith(ext))) continue;
            replaceInFile(filePath);
        }
    }
}

// 1. Rename iOS files
console.log('Renaming iOS files...');
try {
    const iosDir = path.join(projectPath, 'ios');
    
    // Rename .xcodeproj
    if (fs.existsSync(path.join(iosDir, `${oldName}.xcodeproj`))) {
        fs.renameSync(path.join(iosDir, `${oldName}.xcodeproj`), path.join(iosDir, `${newName}.xcodeproj`));
    }
    
    // Rename main dir
    if (fs.existsSync(path.join(iosDir, oldName))) {
        fs.renameSync(path.join(iosDir, oldName), path.join(iosDir, newName));
    }
    
    // Rename scheme inside xcodeproj
    const schemeDir = path.join(iosDir, `${newName}.xcodeproj`, 'xcshareddata', 'xcschemes');
    if (fs.existsSync(schemeDir) && fs.existsSync(path.join(schemeDir, `${oldName}.xcscheme`))) {
        fs.renameSync(path.join(schemeDir, `${oldName}.xcscheme`), path.join(schemeDir, `${newName}.xcscheme`));
    }
    
    // Rename Tests dir
    if (fs.existsSync(path.join(iosDir, `${oldName}Tests`))) {
        fs.renameSync(path.join(iosDir, `${oldName}Tests`), path.join(iosDir, `${newName}Tests`));
    }
} catch (e) { console.error('iOS rename error:', e.message); }

// 2. Move Android files
console.log('Moving Android files...');
try {
    const baseJavaPath = path.join(projectPath, 'android/app/src/main/java/com');
    const oldJavaPath = path.join(baseJavaPath, oldPkg);
    const newJavaPath = path.join(baseJavaPath, newPkg);
    
    if (fs.existsSync(oldJavaPath)) {
        if (!fs.existsSync(newJavaPath)) fs.mkdirSync(newJavaPath, { recursive: true });
        const files = fs.readdirSync(oldJavaPath);
        for (const file of files) {
            fs.renameSync(path.join(oldJavaPath, file), path.join(newJavaPath, file));
        }
        // fs.rmdirSync(oldJavaPath); // Keep it just in case, or remove later
        console.log('Android files moved.');
    }
} catch (e) { console.error('Android move error:', e.message); }

// 3. Replace content
console.log('Replacing content...');
walkDir(projectPath);

console.log('Done!');
