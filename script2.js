
// Configuration
const RPC_URL = "https://ethereum-sepolia-rpc.publicnode.com"; // Public Testnet Link
const PRIVATE_KEY = "YOUR_PRIVATE_KEY"; // The account that will pay for transactions
const CONTRACT_ADDRESS = "YOUR_DEPLOYED_CONTRACT_ADDRESS";

// Simplified ABI for the KhozaLogistics contract
const ABI = [
    "function registerCustomer(string _f, string _s, string _a, uint256 _p, string _e) public",
    "function productCount() public view returns (uint256)",
    "function registerCorier(string _f, string _v, string _e, uint256 _p) public",
    "function orderCount() public view returns (uint256)"
];

// Initialize Ethers without MetaMask
const provider = new ethers.JsonRpcProvider(RPC_URL);
const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, wallet);

// Replacement for the 'addToCart' and 'checkout' logic
async function performStandaloneCheckout() {
    console.log("Processing Order on Testnet...");
    
    try {
        const address = document.getElementById('deliveryAddress').value;
        const phone = document.getElementById('contactAddress').value;

        // Automatically sign and send the transaction using the hardcoded Private Key
        const tx = await contract.registerCustomer(
            "Guest", 
            "User", 
            address, 
            BigInt(phone || 0), 
            "guest@khoza.io"
        );
        
        console.log("Transaction Sent! Hash:", tx.hash);
        await tx.wait();
        
        document.getElementById('displayRef').innerText = tx.hash.substring(0, 10);
        document.getElementById('successModal').style.display = 'block';
    } catch (error) {
        console.error("Blockchain error:", error);
        alert("Transaction failed. Check console for details.");
    }
}


