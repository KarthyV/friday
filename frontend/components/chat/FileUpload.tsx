'use client';

import { useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import { UI_SET_UPLOADING } from '@/store/reducers/uiReducer';
import { CHAT_ADD_MESSAGE, CHAT_SET_ERROR } from '@/store/reducers/chatReducer';
import axiosInstance from '@/lib/axios';
import { Message } from '@/types';

interface FileUploadProps {
  conversationId: string;
}

export default function FileUpload({ conversationId }: FileUploadProps) {
  const dispatch = useDispatch<AppDispatch>();
  const isUploading = useSelector((s: RootState) => s.ui.isUploading);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      alert('Only PDF files are supported.');
      return;
    }

    dispatch({ type: UI_SET_UPLOADING, payload: true });
    const formData = new FormData();
    formData.append('file', file);
    formData.append('conversation_id', conversationId);

    try {
      await axiosInstance.post('/api/document/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const confirmMsg: Message = {
        id: `upload-${Date.now()}`,
        role: 'assistant',
        content: `📄 **${file.name}** has been uploaded and processed successfully. You can now ask questions about this document.`,
        conversation_id: conversationId,
        token_count: 0,
        created_at: new Date().toISOString(),
      };
      dispatch({ type: CHAT_ADD_MESSAGE, payload: confirmMsg });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'File upload failed.';
      dispatch({ type: CHAT_SET_ERROR, payload: message });
    } finally {
      dispatch({ type: UI_SET_UPLOADING, payload: false });
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        style={{ display: 'none' }}
        id="file-upload-input"
        onChange={handleFileChange}
      />
      <button
        type="button"
        id="file-upload-button"
        onClick={() => fileInputRef.current?.click()}
        disabled={isUploading}
        title="Upload PDF document"
        style={{
          width: '32px',
          height: '32px',
          border: 'none',
          borderRadius: '8px',
          backgroundColor: 'transparent',
          color: '#737373',
          cursor: isUploading ? 'not-allowed' : 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: isUploading ? 0.4 : 1,
          transition: 'color 0.2s, background-color 0.2s',
        }}
        onMouseEnter={(e) => {
          if (!isUploading) {
            (e.currentTarget as HTMLButtonElement).style.color = '#e5e5e5';
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#2a2a2a';
          }
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.color = '#737373';
          (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'transparent';
        }}
      >
        {isUploading ? (
          <span
            style={{
              width: '15px',
              height: '15px',
              border: '2px solid rgba(115,115,115,0.3)',
              borderTopColor: '#737373',
              borderRadius: '50%',
              display: 'inline-block',
              animation: 'spin 0.7s linear infinite',
            }}
          />
        ) : (
          <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
          </svg>
        )}
      </button>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
}
