import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker, DrawingUtils } from '@mediapipe/tasks-vision';
import { useGestureStore } from '../store';
import { AppState } from '../types';

const GestureController: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { setState, setHandRotation, setCursorPos, setIsReady, state } = useGestureStore();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let handLandmarker: HandLandmarker | null = null;
    let animationFrameId: number;

    const setupMediaPipe = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
        );
        
        handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1
        });

        startWebcam();
      } catch (err) {
        console.error("Error initializing MediaPipe:", err);
        setError("Failed to load AI model.");
      }
    };

    const startWebcam = async () => {
      if (!videoRef.current) return;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        videoRef.current.srcObject = stream;
        videoRef.current.addEventListener("loadeddata", predictWebcam);
      } catch (err) {
        console.error("Error accessing webcam:", err);
        setError("Camera access denied.");
      }
    };

    const predictWebcam = () => {
      if (!handLandmarker || !videoRef.current || !canvasRef.current) return;

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");

      if (video.videoWidth > 0 && video.videoHeight > 0) {
        // Prepare UI
        setIsReady(true);
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        // Detect
        const startTimeMs = performance.now();
        const results = handLandmarker.detectForVideo(video, startTimeMs);

        // Draw
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
        
        if (results.landmarks && results.landmarks.length > 0) {
          const landmarks = results.landmarks[0]; // First hand
          
          // Draw connectors
          const drawingUtils = new DrawingUtils(ctx!);
          drawingUtils.drawConnectors(landmarks, HandLandmarker.HAND_CONNECTIONS, {
            color: "#FF69B4",
            lineWidth: 2
          });
          drawingUtils.drawLandmarks(landmarks, {
            color: "#FFFFFF",
            lineWidth: 1,
            radius: 3
          });

          // --- Logic ---
          
          // 1. Pinch Detection (Index tip vs Thumb tip)
          const thumbTip = landmarks[4];
          const indexTip = landmarks[8];
          const distance = Math.sqrt(
            Math.pow(thumbTip.x - indexTip.x, 2) + 
            Math.pow(thumbTip.y - indexTip.y, 2)
          );

          // Threshold for pinch (normalized coords)
          const isPinching = distance < 0.05;

          if (isPinching) {
            setState(AppState.TREE);
          } else {
            setState(AppState.EXPLODE);
          }

          // 2. Cursor Position (Index tip)
          // Mirror x for natural feeling
          setCursorPos({ x: 1 - indexTip.x, y: indexTip.y });

          // 3. Rotation Control (Wrist x position when hand is open)
          if (!isPinching) {
            // Map x (0-1) to rotation (-PI to PI)
            // 0.5 is center. 
            const rot = (0.5 - landmarks[0].x) * 4; // Sensitivity multiplier
            setHandRotation(rot);
          }
        } else {
          setCursorPos(null);
          // Auto revert or stay? Let's stay in last state but stop rotating
           setHandRotation(0);
        }
      }

      animationFrameId = requestAnimationFrame(predictWebcam);
    };

    setupMediaPipe();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
      }
      if (handLandmarker) handLandmarker.close();
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  if (error) {
    return (
      <div className="absolute bottom-4 right-4 p-4 bg-red-900/50 text-red-200 border border-red-500 rounded-lg text-sm font-sans z-50">
        {error}
      </div>
    );
  }

  return (
    <div className="absolute bottom-4 right-4 w-32 h-24 sm:w-48 sm:h-36 rounded-xl overflow-hidden border-2 border-pink-500/30 bg-black/50 backdrop-blur-sm shadow-[0_0_20px_rgba(255,105,180,0.3)] z-50 transition-all duration-300 group hover:border-pink-500/80">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="absolute top-0 left-0 w-full h-full object-cover transform -scale-x-100 opacity-60 group-hover:opacity-100 transition-opacity"
      />
      <canvas
        ref={canvasRef}
        className="absolute top-0 left-0 w-full h-full object-cover transform -scale-x-100 pointer-events-none"
      />
      <div className="absolute bottom-1 left-2 text-[10px] text-pink-300 font-mono tracking-widest uppercase">
        AI Vision {state}
      </div>
    </div>
  );
};

export default GestureController;
