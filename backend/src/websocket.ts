import { WebSocket, WebSocketServer } from "ws";

const wss = new WebSocketServer({ port: 8080 });
let senderSocket: WebSocket | null = null;
let receiverSocket: WebSocket | null = null;


wss.on("connection", (ws: WebSocket) => {
    // console.log("client connected");
    ws.on("error", (err) => {
        console.log("error", err);
    })
    ws.on("message", (data) => {
        // console.log(data.toString()); 
        const message = JSON.parse(data.toString());
        if (message.type === "sender") {
            console.log("sender connected");
            senderSocket = ws;
        } else if (message.type === "receiver") {
            console.log("receiver connected");
            receiverSocket = ws;
        } else if (message.type === 'createOffer') {
            console.log("createOffer received");
            if (ws !== senderSocket) return;
            if (receiverSocket) {
                //  console.log(message) ; 
                receiverSocket.send(JSON.stringify({
                    type: "createOffer",
                    offer: message.sdp
                }));
            }
        } else if (message.type === "createAnswer") {
            console.log("createAnswer received");
            if (ws !== receiverSocket) return;
            if (senderSocket) {
                senderSocket.send(JSON.stringify({ type: 'createAnswer', sdp: message.sdp }));
            }
        } else if (message.type === "iceCandidate") {
            
             if (ws === receiverSocket) {
                console.log("iceCandidates called for sender") ; 
                senderSocket?.send(JSON.stringify({ type: 'iceCandidate', candidate: message.candidate }));
            }else if (ws === senderSocket) {
                console.log("iceCandidates called for reciever") ; 
                receiverSocket?.send(JSON.stringify({ type: 'iceCandidate', candidate: message.candidate }));
            }
        }
    });
    });
