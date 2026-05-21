// config.js - Keep this file out of your public GitHub/Repositories
const env = {
    RPC_URL: "https://ethereum-sepolia-rpc.publicnode.com",
    CONTRACT_ADDRESS: "0xdEB791266bE6ACca34F58989dD75cCb52d4fba7c",
    MASTER_KEY: "0x38c7c4a5de74883af146fd14cc61d6f89313bbce1ad6c931b25dd1efcfb86a9d"
};

// Freeze the object so the variables cannot be changed during execution
Object.freeze(env);