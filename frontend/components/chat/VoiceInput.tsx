'use client';

import { useRef, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import { UI_SET_RECORDING } from '@/store/reducers/uiReducer';
import axiosInstance from '@/lib/axios';
import { CHAT_ADD_MESSAGE, CHAT_SET_LOADING } from '@/store/reducers/chatReducer';
import { Message } from '@/types';

interface VoiceInputProps {
  conversationId: string;
}

export default function VoiceInput({ conversationId }: VoiceInputProps) {
  const dispatch = useDispatch<AppDispatch>();
  const isRecording = useSelector((s: RootState) => s.ui.isRecording);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Dialog & Playback states
  const [showDialog, setShowDialog] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioBlob(blob);
        setAudioUrl(url);
        setShowDialog(true);
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      dispatch({ type: UI_SET_RECORDING, payload: true });
      setRecordingSeconds(0);
      timerRef.current = setInterval(() => setRecordingSeconds((s) => s + 1), 1000);
    } catch {
      alert('Microphone access denied.');
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    dispatch({ type: UI_SET_RECORDING, payload: false });
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const cleanupAudio = () => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    setAudioBlob(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setShowDialog(false);
  };

  const handleSendVoice = async () => {
    if (!audioBlob) return;
    const blobToSend = audioBlob;
    cleanupAudio();

    const formData = new FormData();
    formData.append('file', blobToSend, 'recording.webm');
    formData.append('conversation_id', conversationId);
    dispatch({ type: CHAT_SET_LOADING, payload: true });
    try {
      const { data } = await axiosInstance.post('/api/voice/chat', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const userMsg: Message = {
        id: `voice-user-${Date.now()}`,
        role: 'user',
        content: `🎤 ${data.transcription}`,
        conversation_id: conversationId,
        token_count: 0,
        created_at: new Date().toISOString(),
      };
      dispatch({ type: CHAT_ADD_MESSAGE, payload: userMsg });
      const assistantMsg: Message = {
        id: `voice-assistant-${Date.now()}`,
        role: 'assistant',
        content: data.response.response,
        conversation_id: conversationId,
        token_count: 0,
        created_at: new Date().toISOString(),
        intent: data.response.intent,
      };
      dispatch({ type: CHAT_ADD_MESSAGE, payload: assistantMsg });
    } catch (err) {
      console.error('Voice send failed:', err);
    } finally {
      dispatch({ type: CHAT_SET_LOADING, payload: false });
    }
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch((err) => console.error('Play failed:', err));
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = clickX / rect.width;
    const newTime = percentage * duration;
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const formatTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const formatAudioTime = (time: number) => {
    if (isNaN(time)) return '00:00';
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Modern Dialog Styling (Friday aesthetic)
  const backdropStyle: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    backdropFilter: 'blur(6px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
  };

  const dialogStyle: React.CSSProperties = {
    backgroundColor: '#171717',
    border: '1px solid #2e2e2e',
    borderRadius: '12px',
    padding: '24px',
    width: '380px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.4)',
  };

  const headerStyle: React.CSSProperties = {
    fontSize: '16px',
    fontWeight: 600,
    color: '#f5f5f5',
    margin: 0,
  };

  const playerContainerStyle: React.CSSProperties = {
    backgroundColor: '#262626',
    border: '1px solid #2e2e2e',
    borderRadius: '8px',
    padding: '14px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  };

  const playButtonStyle: React.CSSProperties = {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    backgroundColor: '#4f46e5',
    color: '#ffffff',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  };

  const progressTrackStyle: React.CSSProperties = {
    flex: 1,
    height: '6px',
    backgroundColor: '#404040',
    borderRadius: '3px',
    position: 'relative',
    cursor: 'pointer',
  };

  const progressFillStyle: React.CSSProperties = {
    height: '100%',
    backgroundColor: '#818cf8',
    borderRadius: '3px',
    width: `${(currentTime / (duration || 1)) * 100}%`,
  };

  const timeLabelStyle: React.CSSProperties = {
    fontSize: '12px',
    fontFamily: 'monospace',
    color: '#a3a3a3',
    minWidth: '75px',
    textAlign: 'right',
  };

  const footerStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
  };

  const discardButtonStyle: React.CSSProperties = {
    backgroundColor: 'transparent',
    color: '#737373',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 500,
    transition: 'color 0.2s, background-color 0.2s',
  };

  const sendButtonStyle: React.CSSProperties = {
    backgroundColor: '#4f46e5',
    color: '#ffffff',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 500,
    transition: 'background-color 0.2s',
  };

  return (
    <>
      <button
        type="button"
        id="voice-record-button"
        onClick={isRecording ? stopRecording : startRecording}
        title={isRecording ? 'Stop recording' : 'Start voice message'}
        style={{
          height: '32px',
          border: 'none',
          borderRadius: '8px',
          backgroundColor: isRecording ? 'rgba(239,68,68,0.15)' : 'transparent',
          color: isRecording ? '#f87171' : '#737373',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '5px',
          padding: '0 8px',
          transition: 'color 0.2s, background-color 0.2s',
        }}
        onMouseEnter={(e) => {
          if (!isRecording) {
            (e.currentTarget as HTMLButtonElement).style.color = '#e5e5e5';
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#2a2a2a';
          }
        }}
        onMouseLeave={(e) => {
          if (!isRecording) {
            (e.currentTarget as HTMLButtonElement).style.color = '#737373';
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'transparent';
          }
        }}
      >
        {isRecording ? (
          <>
            <span
              className="recording-pulse"
              style={{
                width: '7px',
                height: '7px',
                backgroundColor: '#ef4444',
                borderRadius: '50%',
                display: 'inline-block',
              }}
            />
            <span style={{ fontSize: '11px', fontFamily: 'monospace' }}>{formatTime(recordingSeconds)}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <rect x="4" y="4" width="16" height="16" rx="2" />
            </svg>
          </>
        ) : (
          <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 1a4 4 0 014 4v6a4 4 0 01-8 0V5a4 4 0 014-4z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 10a7 7 0 01-14 0M12 19v4M8 23h8" />
          </svg>
        )}
      </button>

      {showDialog && audioUrl && (
        <div style={backdropStyle}>
          <div style={dialogStyle}>
            <h3 style={headerStyle}>Confirm Voice Message</h3>
            
            {/* Custom Audio Player */}
            <div style={playerContainerStyle}>
              <button
                type="button"
                onClick={togglePlay}
                style={playButtonStyle}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#4338ca';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#4f46e5';
                }}
              >
                {isPlaying ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                  </svg>
                ) : (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style={{ marginLeft: '2px' }}>
                    <path d="M8 5v14l11-7z" />
                  </svg>
                )}
              </button>

              <div style={progressTrackStyle} onClick={handleProgressClick}>
                <div style={progressFillStyle} />
              </div>

              <div style={timeLabelStyle}>
                {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
              </div>
            </div>

            {/* Hidden HTML Audio for state management */}
            <audio
              ref={audioRef}
              src={audioUrl}
              onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
              onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
              onEnded={() => setIsPlaying(false)}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
            />

            {/* Actions */}
            <div style={footerStyle}>
              <button
                type="button"
                onClick={cleanupAudio}
                style={discardButtonStyle}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.color = '#e5e5e5';
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#262626';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.color = '#737373';
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'transparent';
                }}
              >
                Discard
              </button>
              <button
                type="button"
                onClick={handleSendVoice}
                style={sendButtonStyle}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#4338ca';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#4f46e5';
                }}
              >
                Send Message
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
