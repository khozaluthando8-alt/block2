// refuel.js - Runs on your server/local terminal
const express = require('express');
const { ethers } = require('ethers');
require('dotenv').config(); // Your MASTER_KEY is safe here

const app = express();
app.use(express.json());

const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
const masterWallet = new ethers.Wallet(process.env.MASTER_KEY, provider);

app.post('/refuel', async (req, res) => {
    const { userAddress } = req.body;
    
    try {
        // Send a small amount of gas to the user
        const tx = await masterWallet.sendTransaction({
            to: userAddress,
            value: ethers.parseEther("0.005") 
        });
        await tx.wait();
        res.json({ success: true, hash: tx.hash });
    } catch (error) {
        res.status(500).json({ error: "Refuel failed" });
    }
});

app.listen(3000, () => console.log("Security API running on port 3000"));