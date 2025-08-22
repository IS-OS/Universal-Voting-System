// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract UniversalVoting {
    struct Petition {
        string title;
        string description;
        address creator;
        uint256 startTime;
        uint256 endTime;
        uint256 yesVotes;
        uint256 noVotes;
        mapping(address => bool) hasVoted;
    }

    mapping(uint256 => Petition) public petitions;
    uint256 public petitionCount;

    event PetitionCreated(uint256 indexed id, string title, address creator);
    event VoteCast(uint256 indexed id, address voter, bool voteYes);
    event ResultsReadyForPetition(uint256 indexed id, uint256 yes, uint256 no, bool adopted);

    modifier validPetition(uint256 _id) {
        require(_id > 0 && _id <= petitionCount, "Invalid petition ID");
        _;
    }

    modifier canVote(uint256 _id) {
        Petition storage p = petitions[_id];
        require(block.timestamp >= p.startTime && block.timestamp <= p.endTime, "Voting not active");
        require(!p.hasVoted[msg.sender], "Already voted");
        _;
    }

    function createPetition(string memory _title, string memory _description, uint256 _duration) public {
        petitionCount++;
        Petition storage p = petitions[petitionCount];
        p.title = _title;
        p.description = _description;
        p.creator = msg.sender;
        p.startTime = block.timestamp;
        p.endTime = block.timestamp + _duration;
        emit PetitionCreated(petitionCount, _title, msg.sender);
    }

    function vote(uint256 _id, bool _voteYes) public validPetition(_id) canVote(_id) {
        Petition storage p = petitions[_id];
        p.hasVoted[msg.sender] = true;
        if (_voteYes) {
            p.yesVotes++;
        } else {
            p.noVotes++;
        }
        emit VoteCast(_id, msg.sender, _voteYes);
    }

    function getResults(uint256 _id) public view validPetition(_id) returns (uint256 yes, uint256 no, bool adopted) {
        Petition storage p = petitions[_id];
        bool isAdopted = (block.timestamp > p.endTime) && (p.yesVotes > p.noVotes);
        return (p.yesVotes, p.noVotes, isAdopted);
    }

    function emitResults(uint256 _id) public validPetition(_id) {
        Petition storage p = petitions[_id];
        require(block.timestamp > p.endTime, "Voting not ended");
        bool isAdopted = p.yesVotes > p.noVotes;
        emit ResultsReadyForPetition(_id, p.yesVotes, p.noVotes, isAdopted);
    }
}