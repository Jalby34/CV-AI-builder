import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { MicrophoneIcon, SpeakerWaveIcon, StopIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { ResumeData } from '../types';

interface Props {
  resumeData: ResumeData;
  isOpen: boolean;
  onClose: () => void;
}

export const VoiceAgent: React.FC<Props> = ({ resumeData, isOpen, onClose }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isTalking, setIsTalking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Refs for Audio
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const sessionRef = useRef<any>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, []);

  const connect = async () => {
    try {
      setError(null);
      const apiKey = process.env.API_KEY;
      if (!apiKey) throw new Error("API Key missing");

      const ai = new GoogleGenAI({ apiKey });
      
      // Init Audio Contexts
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = outputCtx;

      // Request Mic
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      // Start Session
      const config = {
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        responseModalities: [Modality.AUDIO],
        systemInstruction: `
          You are a professional, encouraging, and expert Resume Coach named "CV Forge Assistant".
          You are talking to a user who is building their CV. 
          Here is their current resume data in JSON format: ${JSON.stringify(resumeData).slice(0, 5000)}.
          
          Your goal:
          1. Briefly introduce yourself.
          2. Ask them what specific part of their resume they want to improve (Summary, Experience, etc).
          3. Give short, punchy advice.
          4. Be conversational. Do not read raw JSON.
        `,
      };

      const sessionPromise = ai.live.connect({
        model: config.model,
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction: config.systemInstruction,
        },
        callbacks: {
          onopen: () => {
            setIsConnected(true);
            
            // Setup Input Streaming
            const source = inputCtx.createMediaStreamSource(stream);
            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createBlob(inputData);
              sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
            };

            source.connect(processor);
            processor.connect(inputCtx.destination);
            
            sourceRef.current = source;
            processorRef.current = processor;
          },
          onmessage: async (msg: LiveServerMessage) => {
            const base64Audio = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
               setIsTalking(true);
               await playAudio(base64Audio, outputCtx);
               setIsTalking(false);
            }
          },
          onclose: () => {
            setIsConnected(false);
            disconnect();
          },
          onerror: (err) => {
            console.error(err);
            setError("Connection error.");
            disconnect();
          }
        }
      });

      sessionRef.current = sessionPromise;

    } catch (e: any) {
      console.error(e);
      setError(e.message || "Failed to connect");
    }
  };

  const disconnect = () => {
    setIsConnected(false);
    
    // Stop Tracks
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(t => t.stop());
      mediaStreamRef.current = null;
    }

    // Disconnect Audio Nodes
    if (sourceRef.current) sourceRef.current.disconnect();
    if (processorRef.current) processorRef.current.disconnect();
    if (audioContextRef.current) audioContextRef.current.close();

    // Close Session (Not directly available on promise, but assuming closure triggers onclose)
    // We can't explicitly close the promise-based session easily without the session object resolving, 
    // but stopping the stream effectively ends interaction.
  };

  // Helper: Play Audio
  const playAudio = async (base64: string, ctx: AudioContext) => {
    const audioBuffer = await decodeAudioData(decode(base64), ctx);
    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);
    
    const now = ctx.currentTime;
    // Schedule next chunk
    const startTime = Math.max(now, nextStartTimeRef.current);
    source.start(startTime);
    nextStartTimeRef.current = startTime + audioBuffer.duration;
  };

  // Helpers from Google GenAI SDK examples
  function createBlob(data: Float32Array) {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
      int16[i] = data[i] * 32768;
    }
    return {
      data: encode(new Uint8Array(int16.buffer)),
      mimeType: 'audio/pcm;rate=16000',
    };
  }

  function encode(bytes: Uint8Array) {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  function decode(base64: string) {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  }

  async function decodeAudioData(data: Uint8Array, ctx: AudioContext) {
    // Basic PCM decoding for 24000Hz 1 channel (as per Live API defaults)
    const dataInt16 = new Int16Array(data.buffer);
    const buffer = ctx.createBuffer(1, dataInt16.length, 24000);
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < dataInt16.length; i++) {
      channelData[i] = dataInt16[i] / 32768.0;
    }
    return buffer;
  }

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-20 right-6 z-50 animate-slideIn">
      <div className="bg-white rounded-2xl shadow-2xl w-80 overflow-hidden border border-gray-200 flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-brand-blue to-indigo-600 p-4 flex justify-between items-center text-white">
          <div className="flex items-center gap-2">
            <MicrophoneIcon className="w-5 h-5"/>
            <span className="font-bold">Voice Assistant</span>
          </div>
          <button onClick={onClose} className="hover:bg-white/20 rounded-full p-1 transition">
            <XMarkIcon className="w-5 h-5"/>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 flex flex-col items-center justify-center min-h-[200px] bg-gray-50">
          {!isConnected ? (
             <div className="text-center space-y-4">
               <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto text-brand-blue">
                 <MicrophoneIcon className="w-8 h-8"/>
               </div>
               <p className="text-sm text-gray-600">Start a live voice session to get real-time feedback on your CV.</p>
               {error && <p className="text-xs text-red-500 font-bold">{error}</p>}
               <button 
                 onClick={connect}
                 className="w-full bg-brand-blue text-white py-2 rounded-lg font-bold hover:bg-brand-accent shadow-md transition transform active:scale-95"
               >
                 Start Conversation
               </button>
             </div>
          ) : (
             <div className="text-center space-y-6">
                <div className={`relative w-20 h-20 rounded-full flex items-center justify-center mx-auto transition-all duration-300 ${isTalking ? 'bg-green-100 scale-110 shadow-green-200' : 'bg-red-100'}`}>
                   {/* Pulse Effect */}
                   <div className={`absolute inset-0 rounded-full ${isTalking ? 'animate-ping bg-green-200 opacity-75' : ''}`}></div>
                   {isTalking ? (
                     <SpeakerWaveIcon className="w-8 h-8 text-green-600 relative z-10"/>
                   ) : (
                     <MicrophoneIcon className="w-8 h-8 text-red-600 relative z-10"/>
                   )}
                </div>
                
                <div>
                   <h4 className="font-bold text-gray-800">{isTalking ? 'Assistant Speaking...' : 'Listening...'}</h4>
                   <p className="text-xs text-gray-500 mt-1">Speak clearly into your microphone</p>
                </div>

                <button 
                  onClick={disconnect}
                  className="px-6 py-2 border border-gray-300 rounded-full text-sm font-bold text-gray-700 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition"
                >
                  End Session
                </button>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};