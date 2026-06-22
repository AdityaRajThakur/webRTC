import { useEffect, useRef } from "react";
import { useState } from "react";
export default function Sender() {
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [pc1, setPc] = useState<RTCPeerConnection | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null) ; 
  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8080");
    setSocket(ws);
    ws.onopen = () => {
      ws.send(JSON.stringify({ type: "sender" }));
    };
  }, []);
  async function startSendingVideo() {
    if (!socket) {
      alert("socket not found");
      return;
    }
    const pc = new RTCPeerConnection();
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: false,
    });
    //setPc(pc);
    pc.addTrack(stream.getVideoTracks()[0], stream);
    
    console.log(pc.getTransceivers()) ; 

    console.log(stream.getVideoTracks()[0]);

    pc.onnegotiationneeded = async () => {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      console.log(offer);
      socket.send(JSON.stringify({ type: "createOffer", sdp: offer }));
    };

    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);

      if (message.type === "createAnswer") {
        console.log("set the remote description");
        pc.setRemoteDescription(message.sdp);
      }

      if (message.type === "iceCandidate") {
        console.log("added iceCandidate");
        pc.addIceCandidate(message.candidate);
      }
    };
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        console.log("ice candidate from sender");
        socket?.send(
          JSON.stringify({ type: "iceCandidate", candidate: event.candidate }),
        );
      }
    };
    getCameraStreamAndSend(pc) ; 
  }
      const getCameraStreamAndSend = (pc: RTCPeerConnection) => {
        navigator.mediaDevices.getUserMedia({ video: true }).then((stream) => {
            if(videoRef.current){
                videoRef.current.srcObject =stream ; 
                videoRef.current.play() ; 
            }
        });
    }

  return (
    <div>
      <button onClick={startSendingVideo}>Send Video <video ref ={videoRef} ></video></button>
    </div>
  );
}
