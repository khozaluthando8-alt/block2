// netlify/functions/refuel.js
const { ethers } = require("ethers");

exports.handler = async (event, context) => {
    // Only allow POST requests
    if (event.httpMethod !== "POST") {
        return { statusCode: 405, body: "Method Not Allowed" };
    }

    try {
        const { userAddress } = JSON.parse(event.body);
        
        // Environment variables stored safely in Netlify dashboard
        const RPC_URL = process.env.RPC_URL;
        const MASTER_KEY = process.env.MASTER_KEY;

        const provider = new ethers.JsonRpcProvider(RPC_URL);
        const wallet = new ethers.Wallet(MASTER_KEY, provider);

        // Send gas to the user's generated address
        const tx = await wallet.sendTransaction({
            to: userAddress,
            value: ethers.parseUnits("0.005", "ether") 
        });

        return {
            statusCode: 200,
            body: JSON.stringify({ success: true, txHash: tx.hash })
        };
    } catch (error) {
        return {
            statusCode: 500,
            body: JSON.stringify({ error: error.message })
        };
    }
};