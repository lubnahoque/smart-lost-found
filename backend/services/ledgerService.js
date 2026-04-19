const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const LEDGER_PATH = path.join(__dirname, '../ledger.json');

const ledgerService = {
    // Initialize the ledger with a genesis block if it doesn't exist
    init: () => {
        if (!fs.existsSync(LEDGER_PATH)) {
            const genesisBlock = {
                index: 0,
                timestamp: new Date().toISOString(),
                data: "Genesis Block - SmartMatch Ledger Initialized",
                previousHash: "0",
                hash: ledgerService.calculateHash(0, "0", new Date().toISOString(), "Genesis Block - SmartMatch Ledger Initialized")
            };
            fs.writeFileSync(LEDGER_PATH, JSON.stringify([genesisBlock], null, 4));
        }
    },

    calculateHash: (index, previousHash, timestamp, data) => {
        return crypto
            .createHash('sha256')
            .update(index + previousHash + timestamp + JSON.stringify(data))
            .digest('hex');
    },

    getLatestBlock: () => {
        const blocks = JSON.parse(fs.readFileSync(LEDGER_PATH, 'utf8'));
        return blocks[blocks.length - 1];
    },

    addBlock: (data) => {
        const blocks = JSON.parse(fs.readFileSync(LEDGER_PATH, 'utf8'));
        const prevBlock = blocks[blocks.length - 1];
        const newIndex = prevBlock.index + 1;
        const newTimestamp = new Date().toISOString();
        const newHash = ledgerService.calculateHash(newIndex, prevBlock.hash, newTimestamp, data);

        const newBlock = {
            index: newIndex,
            timestamp: newTimestamp,
            data: data,
            previousHash: prevBlock.hash,
            hash: newHash
        };

        blocks.push(newBlock);
        fs.writeFileSync(LEDGER_PATH, JSON.stringify(blocks, null, 4));
        return newBlock;
    },

    getChain: () => {
        if (!fs.existsSync(LEDGER_PATH)) return [];
        return JSON.parse(fs.readFileSync(LEDGER_PATH, 'utf8'));
    }
};

// Auto-init
ledgerService.init();

module.exports = ledgerService;
