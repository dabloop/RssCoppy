const fs = require('fs')
const util = require('util');

const Cooldowns = new Map();

function Cooldown(options, action) {
    const currentTime = Date.now();
    const key = `${options.subject}_${options.user.id}`;

    if (action === 'set') {
        Cooldowns.set(key, currentTime + options.timeout);
    }
    
    if (action === 'get') {
        const cooldown = Cooldowns.get(key);
        if (cooldown && cooldown >= currentTime) {
            return Math.floor((cooldown - currentTime) / 1000);
        } else {
            Cooldown(options, 'remove');
            return false;
        }
    }
    
    if (action === 'remove') {
        Cooldowns.delete(key);
    }
}

function GetData(file) {
    try {
        const data = fs.readFileSync(file, 'utf8');
        const jsonData = JSON.parse(data);
        return jsonData;
    } catch (err) {
        console.error('Error reading or parsing file:', err);
        throw err;
    }
}

function SaveData(file, Data) { 
    fs.writeFileSync(file, JSON.stringify(Data, null, 2));
}
module.exports = { GetData, SaveData}