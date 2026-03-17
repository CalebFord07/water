document.addEventListener('DOMContentLoaded', () => {
    // Game state
    let gameState = {
        credits: 0,
        score: 0,
        bucket: { water: 0, capacity: 10, type: null }, // 'unfiltered' or 'purified'
        purifier: { water: 0, capacity: 30, level: 1 },
        purifiedTank: { water: 0, capacity: 20, level: 1 },
        battery: { charge: 0, capacity: 20, level: 1 },
        generator: { level: 1 },
        solarPanel: { equipped: false },
        inventory: ['bucket', null, null, null],
        equipped: 0 // index of equipped slot
    };

    // DOM elements
    const navButtons = document.querySelectorAll('#nav button');
    const screens = document.querySelectorAll('.screen');
    const creditsEl = document.getElementById('credits');
    const scoreEl = document.getElementById('score');
    const bucketWaterEl = document.getElementById('bucket-water');
    const bucketCapacityEl = document.getElementById('bucket-capacity');
    const bucketTypeEl = document.getElementById('bucket-type');
    const tankWaterEl = document.getElementById('tank-water');
    const tankCapacityEl = document.getElementById('tank-capacity');
    const purifierWaterEl = document.getElementById('purifier-water');
    const purifierCapacityEl = document.getElementById('purifier-capacity');
    const batteryChargeEl = document.getElementById('battery-charge');
    const batteryCapacityEl = document.getElementById('battery-capacity');
    const river = document.getElementById('river');
    const purifiedTankEl = document.getElementById('purified-tank');
    const purifierEl = document.getElementById('purifier');
    const generatorEl = document.getElementById('generator');
    const shopItems = document.querySelectorAll('.item');
    const donationBucket = document.getElementById('donation-bucket');
    const slots = document.querySelectorAll('.slot');

    // Navigation
    navButtons.forEach(button => {
        button.addEventListener('click', () => {
            const screenId = button.id.replace('nav-', '') + '-screen';
            showScreen(screenId);
        });
    });

    function showScreen(screenId) {
        screens.forEach(screen => screen.classList.remove('active'));
        document.getElementById(screenId).classList.add('active');
    }

    // Inventory
    slots.forEach(slot => {
        slot.addEventListener('click', () => {
            const slotIndex = parseInt(slot.dataset.slot);
            if (gameState.inventory[slotIndex]) {
                gameState.equipped = slotIndex;
                updateInventory();
            }
        });
    });

    function updateInventory() {
        slots.forEach((slot, index) => {
            slot.classList.toggle('equipped', index === gameState.equipped);
            slot.textContent = gameState.inventory[index] || '';
        });
        gameState.solarPanel.equipped = gameState.inventory[gameState.equipped] === 'solar-panel';
    }

    // Update display
    function updateDisplay() {
        creditsEl.textContent = gameState.credits;
        scoreEl.textContent = gameState.score;
        bucketWaterEl.textContent = gameState.bucket.water;
        bucketCapacityEl.textContent = gameState.bucket.capacity;
        bucketTypeEl.textContent = gameState.bucket.type || 'empty';
        tankWaterEl.textContent = gameState.purifiedTank.water;
        tankCapacityEl.textContent = gameState.purifiedTank.capacity;
        purifierWaterEl.textContent = gameState.purifier.water;
        purifierCapacityEl.textContent = gameState.purifier.capacity;
        batteryChargeEl.textContent = gameState.battery.charge;
        batteryCapacityEl.textContent = gameState.battery.capacity;
        updateInventory();
    }

    // River interaction
    river.addEventListener('click', () => {
        if (gameState.inventory[gameState.equipped] === 'bucket' && gameState.bucket.water < gameState.bucket.capacity) {
            const increment = Math.floor(gameState.bucket.capacity / 10);
            gameState.bucket.water = Math.min(gameState.bucket.water + increment, gameState.bucket.capacity);
            gameState.bucket.type = 'unfiltered';
            updateDisplay();
        }
    });

    // Purified tank interaction
    purifiedTankEl.addEventListener('click', () => {
        if (gameState.inventory[gameState.equipped] === 'bucket' && gameState.purifiedTank.water > 0) {
            if (gameState.bucket.type === 'unfiltered') {
                gameState.bucket.water = 0;
            }
            const increment = Math.floor(gameState.purifiedTank.capacity / 10);
            const transfer = Math.min(increment, gameState.purifiedTank.water, gameState.bucket.capacity - gameState.bucket.water);
            gameState.purifiedTank.water -= transfer;
            gameState.bucket.water += transfer;
            gameState.bucket.type = 'purified';
            updateDisplay();
        }
    });

    // Purifier interaction
    purifierEl.addEventListener('click', () => {
        if (gameState.inventory[gameState.equipped] === 'bucket' && gameState.bucket.water > 0 && gameState.bucket.type === 'unfiltered') {
            const increment = Math.floor(gameState.bucket.capacity / 10);
            const transfer = Math.min(increment, gameState.bucket.water, gameState.purifier.capacity - gameState.purifier.water);
            gameState.bucket.water -= transfer;
            gameState.purifier.water += transfer;
            if (gameState.bucket.water === 0) {
                gameState.bucket.type = null;
            }
            updateDisplay();
        }
    });

    // Generator interaction
    generatorEl.addEventListener('click', () => {
        if (gameState.battery.charge < gameState.battery.capacity) {
            const increment = Math.floor(gameState.battery.capacity / 10);
            gameState.battery.charge = Math.min(gameState.battery.charge + increment, gameState.battery.capacity);
            updateDisplay();
        }
    });

    // Shop interactions
    shopItems.forEach(item => {
        item.addEventListener('click', () => {
            const itemType = item.dataset.item;
            let cost = 0;
            switch (itemType) {
                case 'purifier-upgrade': cost = 50; break;
                case 'tank-upgrade': cost = 40; break;
                case 'generator-upgrade': cost = 30; break;
                case 'battery-upgrade': cost = 35; break;
                case 'solar-panel': cost = 60; break;
                case 'bucket-upgrade': cost = 20; break;
            }
            if (gameState.credits >= cost) {
                gameState.credits -= cost;
                if (itemType === 'solar-panel') {
                    // Add to inventory
                    const emptySlot = gameState.inventory.indexOf(null);
                    if (emptySlot !== -1) {
                        gameState.inventory[emptySlot] = itemType;
                    } else {
                        alert('Inventory full!');
                        return;
                    }
                }
                applyUpgrade(itemType);
                updateDisplay();
                alert(`${itemType} purchased!`);
            } else {
                alert('Not enough credits!');
            }
        });
    });

    function applyUpgrade(itemType) {
        switch (itemType) {
            case 'purifier-upgrade':
                gameState.purifier.level++;
                gameState.purifier.capacity += 10;
                break;
            case 'tank-upgrade':
                gameState.purifiedTank.level++;
                gameState.purifiedTank.capacity += 15;
                break;
            case 'generator-upgrade':
                gameState.generator.level++;
                break;
            case 'battery-upgrade':
                gameState.battery.level++;
                gameState.battery.capacity += 20;
                break;
            case 'solar-panel':
                gameState.solarPanel.equipped = true;
                break;
            case 'bucket-upgrade':
                gameState.bucket.capacity += 5;
                break;
        }
    }

    // Donation
    donationBucket.addEventListener('click', () => {
        if (gameState.inventory[gameState.equipped] === 'bucket' && gameState.bucket.water > 0) {
            const donated = gameState.bucket.water;
            const wasPurified = gameState.bucket.type === 'purified';
            gameState.bucket.water = 0;
            gameState.bucket.type = null;
            if (wasPurified) {
                gameState.credits += donated * 2;
                gameState.score += donated * 10;
                alert(`Donated ${donated}L purified water! Earned ${donated * 2} credits and ${donated * 10} score!`);
            } else {
                gameState.credits = Math.max(0, gameState.credits - donated);
                gameState.score = Math.max(0, gameState.score - donated * 5);
                alert(`Donated unfiltered water! Lost ${donated} credits and ${donated * 5} score!`);
            }
            updateDisplay();
        }
    });

    // Automatic processes
    setInterval(() => {
        // Solar panel charges battery
        if (gameState.solarPanel.equipped && gameState.battery.charge < gameState.battery.capacity) {
            gameState.battery.charge = Math.min(gameState.battery.charge + 1, gameState.battery.capacity);
        }
        // Purifier purifies water
        if (gameState.purifier.water > 0 && gameState.battery.charge > 0 && gameState.purifiedTank.water < gameState.purifiedTank.capacity) {
            const increment = Math.floor(gameState.purifiedTank.capacity / 10);
            const purify = Math.min(increment, gameState.purifier.water, Math.floor(gameState.battery.charge), gameState.purifiedTank.capacity - gameState.purifiedTank.water);
            gameState.purifier.water -= purify;
            gameState.purifiedTank.water += purify;
            gameState.battery.charge -= purify;
        }
        updateDisplay();
    }, 1000);

    // Initial display
    updateDisplay();
});
