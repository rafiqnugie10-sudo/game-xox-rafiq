let roomId = "";
let mySymbol = "";
let gameRef = null;

const statusText = document.getElementById("status");

function createRoom() {
    roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    mySymbol = "❌";

    gameRef = database.ref("rooms/" + roomId);
    gameRef.set({
        board: ["", "", "", "", "", "", "", "", ""],
        turn: "❌",
        status: "playing"
    });

    statusText.innerText = "Room: " + roomId + " | Kamu ❌";
    listenGame();
}

function joinRoom() {
    roomId = document.getElementById("roomInput").value.toUpperCase();
    if (!roomId) return alert("Masukkan kode room");

    mySymbol = "⭕";
    gameRef = database.ref("rooms/" + roomId);

    gameRef.once("value", snap => {
        if (!snap.exists()) {
            alert("Room tidak ditemukan");
            return;
        }
        statusText.innerText = "Room: " + roomId + " | Kamu ⭕";
        listenGame();
    });
}

function listenGame() {
    gameRef.on("value", snap => {
        const data = snap.val();
        if (!data) return;

        updateBoard(data.board);

        if (data.status !== "playing") {
            statusText.innerText = data.status;
        } else {
            statusText.innerText = `Room ${roomId} | Giliran: ${data.turn}`;
        }
    });
}

function play(cell, index) {
    if (!gameRef) return alert("Masuk room dulu");

    gameRef.once("value", snap => {
        const data = snap.val();
        if (!data || data.board[index] !== "" || data.turn !== mySymbol) return;

        data.board[index] = mySymbol;
        data.turn = mySymbol === "❌" ? "⭕" : "❌";

        if (checkWinner(data.board, mySymbol)) {
            data.status = mySymbol + " MENANG!";
        }

        gameRef.set(data);
    });
}

function updateBoard(board) {
    document.querySelectorAll(".cell").forEach((cell, i) => {
        cell.innerText = board[i];
        cell.style.color = board[i] === "❌" ? "#ef4444" : "#22c55e";
    });
}

function checkWinner(board, p) {
    const win = [
        [0,1,2],[3,4,5],[6,7,8],
        [0,3,6],[1,4,7],[2,5,8],
        [0,4,8],[2,4,6]
    ];
    return win.some(c => c.every(i => board[i] === p));
}