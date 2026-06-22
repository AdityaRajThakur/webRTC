import { useEffect, useRef, useState } from "react";

export default function Receiver() {
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8080");
    setSocket(ws);

    ws.onopen = () => {
      ws.send(JSON.stringify({ type: "receiver" }));
    };
    let pc = new RTCPeerConnection();

    ws.onmessage = async (event) => {

      const message = JSON.parse(event.data);
      if (message.type === "createOffer") {
        console.log("this is createOffer");
        console.log(message.offer);

        pc.setRemoteDescription(message.offer);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        console.log("this is answer --- " + answer);
        ws.send(JSON.stringify({ type: "createAnswer", sdp: answer }));
        if (message.type === "iceCandidate") {
          console.log("these are iceCandidate");
          console.log(message.candidate);
          pc.addIceCandidate(message.candidate);
        }
        pc.onicecandidate = (event) => {
          if (event.candidate) {
            console.log("ice candidate from receiver");
            console.log(event.candidate);
            ws.send(JSON.stringify({type: "iceCandidate",candidate: event.candidate}));
          }
        };
      }
      pc.ontrack = (event) => {
        console.log("Track received:", event.track.kind);
        if (videoRef.current) {
          videoRef.current.srcObject = new MediaStream([event.track]);
          videoRef.current.play() ;
        }
      };
      console.log(pc.getTransceivers()) ; 
    };
  }, []);
  return (
    <div>
      receiver <video ref={videoRef}></video>
    </div>
  );
}
