let factoryContract;
let activeStoreContract;

// 1. Deploying a new store via Factory
async function deployNewStore() {
    const name = document.getElementById('newStoreName').value;
    const tx = await factoryContract.createStore(name);
    const receipt = await tx.wait();
    alert("Database Created! Refreshing list...");
    loadUserStores();
}

// 2. Loading stores owned by the user
async function loadUserStores() {
    const userAddress = await signer.getAddress();
    // You would call a function in your factory to get stores filtered by owner
    const stores = await factoryContract.getClientStores(userAddress); 
    
    const selector = document.getElementById('storeSelector');
    stores.forEach(addr => {
        let opt = document.createElement('option');
        opt.value = addr;
        opt.innerHTML = addr;
        selector.appendChild(opt);
    });
}

// 3. Switching context to a specific store "Database"
async function switchStore(address) {
    activeStoreContract = new ethers.Contract(address, clientStoreAbi, signer);
    document.getElementById('inventoryControls').style.display = 'block';
    console.log("Now managing store at:", address);
}