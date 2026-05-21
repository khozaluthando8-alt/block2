<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>KHOZA | Sales Analytics</title>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/ethers/6.7.0/ethers.umd.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        :root { --neon-blue: #00d2ff; --dark-bg: #0f172a; }
        body { font-family: 'Inter', sans-serif; background: var(--dark-bg); color: white; margin: 0; padding: 20px; }
        .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-bottom: 30px; }
        .stat-card { background: rgba(255,255,255,0.05); padding: 20px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.1); text-align: center; }
        .stat-card h3 { font-size: 0.8rem; color: #94a3b8; text-transform: uppercase; margin: 0; }
        .stat-card p { font-size: 1.8rem; font-weight: bold; margin: 10px 0 0 0; color: var(--neon-blue); }
        .chart-container { background: rgba(255,255,255,0.05); padding: 20px; border-radius: 12px; margin-top: 20px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 0.9rem; }
        th { text-align: left; color: #94a3b8; padding: 12px; border-bottom: 2px solid #334155; }
        td { padding: 12px; border-bottom: 1px solid #1e293b; }
        .progress-bar { height: 8px; background: #334155; border-radius: 4px; overflow: hidden; width: 100px; }
        .progress-fill { height: 100%; background: var(--neon-blue); }
    </style>
</head>
<body>

    <h1>🚀 Sales Performance <span id="syncLabel" style="font-size: 0.8rem; color: #4ade80;">• LIVE</span></h1>

    <div class="grid">
        <div class="stat-card">
            <h3>Total Revenue (Gross)</h3>
            <p id="totalRevenue">R 0.00</p>
        </div>
        <div class="stat-card">
            <h3>Units Sold</h3>
            <p id="totalUnits">0</p>
        </div>
        <div class="stat-card">
            <h3>Inventory Value</h3>
            <p id="stockValue">R 0.00</p>
        </div>
        <div class="stat-card">
            <h3>Stock Health</h3>
            <p id="stockHealth">0%</p>
        </div>
    </div>

    <div class="chart-container">
        <h3>Product Performance Breakdown</h3>
        <table>
            <thead>
                <tr>
                    <th>Product Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Sold</th>
                    <th>Remaining</th>
                    <th>Stock Status</th>
                </tr>
            </thead>
            <tbody id="salesTableBody">
                </tbody>
        </table>
    </div>

    <script>
        const CONTRACT_ADDRESS = "0x0E763c0d3bCdFa4f744B9DE3355B67B3A9b262Ba";
        const ABI = [
            {"inputs":[],"name":"productCount","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},
            {"inputs":[{"internalType":"uint256","name":"","type":"uint256"}],"name":"products","outputs":[{"internalType":"uint256","name":"id","type":"uint256"},{"internalType":"address","name":"admin","type":"address"},{"internalType":"string","name":"itemCode","type":"string"},{"internalType":"string","name":"itemName","type":"string"},{"internalType":"uint256","name":"retailPrice","type":"uint256"},{"internalType":"uint256","name":"stockPrice","type":"uint256"},{"internalType":"string","name":"colour","type":"string"},{"internalType":"uint256","name":"quantityAvailable","type":"uint256"},{"internalType":"uint256","name":"totalSold","type":"uint256"},{"internalType":"string[]","name":"size","type":"string[]"},{"internalType":"string","name":"category","type":"string"}],"stateMutability":"view","type":"function"}
        ];

        async function initTracker() {
            const provider = new ethers.JsonRpcProvider("https://ethereum-sepolia-rpc.publicnode.com");
            const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);

            try {
                const count = await contract.productCount();
                let totalRevenue = 0n;
                let totalSoldUnits = 0n;
                let totalStockValue = 0n;
                let totalAvailable = 0n;
                
                const tableBody = document.getElementById('salesTableBody');
                tableBody.innerHTML = "";

                for (let i = 1; i <= count; i++) {
                    const p = await contract.products(i);
                    if (p.itemName === "") continue;

                    // Math for Stats
                    const revenue = p.retailPrice * p.totalSold;
                    const stockVal = p.retailPrice * p.quantityAvailable;
                    
                    totalRevenue += revenue;
                    totalSoldUnits += p.totalSold;
                    totalStockValue += stockVal;
                    totalAvailable += p.quantityAvailable;

                    // Calculate individual stock health %
                    const totalProduced = p.totalSold + p.quantityAvailable;
                    const healthPct = totalProduced > 0 ? (Number(p.quantityAvailable) / Number(totalProduced)) * 100 : 0;

                    tableBody.innerHTML += `
                        <tr>
                            <td><strong>${p.itemName}</strong><br><small style="color:#64748b">${p.itemCode}</small></td>
                            <td>${p.category}</td>
                            <td>R${ethers.formatUnits(p.retailPrice, 18)}</td>
                            <td>${p.totalSold}</td>
                            <td>${p.quantityAvailable}</td>
                            <td>
                                <div class="progress-bar">
                                    <div class="progress-fill" style="width: ${healthPct}%"></div>
                                </div>
                                <small>${healthPct.toFixed(0)}% Left</small>
                            </td>
                        </tr>
                    `;
                }

                // Update Dashboard Cards
                document.getElementById('totalRevenue').innerText = `R ${parseFloat(ethers.formatUnits(totalRevenue, 18)).toLocaleString()}`;
                document.getElementById('totalUnits').innerText = totalSoldUnits.toString();
                document.getElementById('stockValue').innerText = `R ${parseFloat(ethers.formatUnits(totalStockValue, 18)).toLocaleString()}`;
                
                const overallHealth = (Number(totalAvailable) / (Number(totalSoldUnits) + Number(totalAvailable))) * 100;
                document.getElementById('stockHealth').innerText = `${overallHealth.toFixed(1)}%`;

            } catch (err) {
                console.error("Sales Track Error:", err);
            }
        }

        window.onload = initTracker;
    </script>
</body>
</html>