pragma solidity ^0.8.0;

contract Inventory {

    struct Item {
        string name;
        string cid; // IPFS CID
    }

    Item[] public items;

    function addItem(string memory _name, string memory _cid) public {
        items.push(Item(_name, _cid));
    }

    function getItem(uint index) public view returns (Item memory) {
        return items[index];
    }

    function getTotalItems() public view returns (uint) {
        return items.length;
    }
}