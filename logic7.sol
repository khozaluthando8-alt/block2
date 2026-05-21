// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract UserDatabase {
    struct Stock {
        string name;
        string size;
        string colour;
        string Item_code;
        uint256 id;
        uint256 price;
        string image; // This stores the IPFS Hash from your JavaScript
        bool isActive;
    }

    // Public mapping allows the 'list(address)' call used in your script 
    mapping(address => Stock) public list;

    // This matches the 'addData' call in your JS writeData() function [cite: 4]
    function addData(
        string memory _name,
        string memory _image,
        uint256 _price,
        string memory _size,
        string memory _Item_code,
        string memory _colour, 
        uint256 _id
    ) public {
        list[msg.sender].name = _name; [cite: 5]
        list[msg.sender].id = _id; [cite: 5]
        list[msg.sender].Item_code = _Item_code; [cite: 5]
        list[msg.sender].colour = _colour; [cite: 5]
        list[msg.sender].size = _size; [cite: 5]
        list[msg.sender].price = _price; [cite: 5]
        list[msg.sender].image = _image; [cite: 5]
        list[msg.sender].isActive = true; [cite: 6]
    }
}