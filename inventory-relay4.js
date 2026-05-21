/**
 * DYNAMIC BLOCKCHAIN INVENTORY LOGIC + IPFS
 */

// 1. Configuration
const RPC_URL = "https://ethereum-sepolia-rpc.publicnode.com";
const CONTRACT_ADDRESS = "0x5CE863517D9dafca81cEe5FaC6daa37F476eB4Ef";
const PINATA_JWT = "PASTE_YOUR_FULL_JWT_HERE"; // Ensure this is the LONG token

// 2. Automatic Wallet Retrieval
// This looks for the key saved by your Login or Registration page
const SESSION_KEY = localStorage.getItem("user_session_key");

if (!SESSION_KEY) {
    alert("No active session. Please login to continue.");
    window.location.href = "login.html";
}

const ABI = [
    "function addProduct(string _itemCode, string _itemName, string[] _urls, uint256 _retail, uint256 _stockPrice, string _colour, uint256 _qty) public",
    "function getRole(address _user) public view returns (string memory)",
    "function admins(address) public view returns (address adminId, string storeName, string bankName, string accountHolder, string accountNumber, bool isActive)"
];

const provider = new ethers.JsonRpcProvider(RPC_URL);
const wallet = new ethers.Wallet(SESSION_KEY, provider);
const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, wallet);

// 3. IPFS Upload Function
async function uploadToIPFS(file) {
    try {
        const formData = new FormData();
        formData.append('file', file);

        const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
            method: "POST",
            headers: {
                'Authorization': `Bearer ${PINATA_JWT}`
            },
            body: formData
        });

        if (!res.ok) throw new Error("Pinata upload failed. Check your JWT token.");
        
        const json = await res.json();
        return `https://gateway.pinata.cloud/ipfs/${json.IpfsHash}`;
    } catch (err) {
        console.error("IPFS Error:", err);
        return null;
    }
}

// 4. Access Guard & UI Setup
async function initializeAdmin() {
    try {
        const userAddress = wallet.address;
        const role = await contract.getRole(userAddress);

        if (role !== "admin") {
            alert("Access Denied: You do not have Admin permissions.");
            window.location.href = "login.html";
            return;
        }

        // Set Store Name in Header
        const profile = await contract.admins(userAddress);
        const display = document.getElementById('storeDisplayName');
        if (display) display.innerText = profile.storeName;

    } catch (error) {
        console.error("Initialization Failed:", error);
    }
}

// 5. Blockchain Sync Logic
async function syncInventory(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    
    try {
        btn.disabled = true;
        btn.innerText = "Uploading Images...";

        // Collect Form Data
        const itemCode = document.getElementById('itemCode').value;
        const itemName = document.getElementById('itemName').value;
        const colors = document.getElementById('colorNames').value.split(',').map(c => c.trim());
        const sizes = Array.from(document.querySelectorAll('.size-opt:checked')).map(s => s.value);
        const retail = BigInt(document.getElementById('retailPrice').value);
        const stock = BigInt(document.getElementById('stockPrice').value);
        const qty = BigInt(document.getElementById('qtyPerSize').value);

        // Process Images
        const imageInputs = document.querySelectorAll('.product-image-input');
        let urls = [];
        for (let input of imageInputs) {
            if (input.files[0]) {
                const url = await uploadToIPFS(input.files[0]);
                if (url) urls.push(url);
            }
        }

        // Loop through colors and sync variations
        const sizeString = sizes.join('/');
        for (let color of colors) {
            btn.innerText = `Syncing ${color}...`;
            const tx = await contract.addProduct(
                itemCode, 
                `${itemName} (${sizeString})`, 
                urls, 
                retail, 
                stock, 
                color, 
                qty
            );
            await tx.wait();
        }

        alert("Success: Inventory is live on the blockchain!");
        location.reload();

    } catch (err) {
        alert("Sync Error: " + (err.reason || err.message));
        btn.disabled = false;
        btn.innerText = "Sync to Blockchain";
    }
}

// Start
window.addEventListener('load', () => {
    initializeAdmin();
    const form = document.getElementById('addItemForm');
    if (form) form.addEventListener('submit', syncInventory);
});