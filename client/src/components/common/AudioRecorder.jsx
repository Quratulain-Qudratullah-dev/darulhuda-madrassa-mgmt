import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Trash2, UploadCloud, CheckCircle2, Loader2 } from 'lucide-react';
import api from '../../services/api';

export default function AudioRecorder({ existingUrl = '', onVoiceUploaded }) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState(existingUrl);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  useEffect(() => {
    setAudioUrl(existingUrl || '');
  }, [existingUrl]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const startRecording = async () => {
    setErrorMsg('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const formData = new FormData();
        formData.append('audio', blob, `ustad_feedback_${Date.now()}.webm`);
        setUploading(true);
        try {
          const res = await api.post('/teacher/upload-voice-note', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
          setAudioUrl(res.data.voiceNoteUrl);
          if (onVoiceUploaded) onVoiceUploaded(res.data.voiceNoteUrl);
        } catch (err) {
          setErrorMsg('Failed to upload voice note to server.');
        } finally {
          setUploading(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setSeconds(0);

      timerRef.current = setInterval(() => {
        setSeconds((prev) => {
          if (prev >= 29) {
            stopRecording();
            return 30;
          }
          return prev + 1;
        });
      }, 1000);
    } catch (err) {
      setErrorMsg('Microphone permission is required to record a 30-sec Ustad voice note.');
    }
  };

  const clearNote = () => {
    setAudioUrl('');
    if (onVoiceUploaded) onVoiceUploaded('');
  };

  return (
    <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-3.5 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Mic className={`w-4 h-4 ${recording ? 'text-rose-600 animate-pulse' : 'text-emerald-800'}`} />
          <span className="text-xs font-bold text-slate-800">
            Ustad Voice Feedback Note (Max 30s)
          </span>
        </div>

        <div className="flex items-center gap-2">
          {!recording ? (
            <button
              type="button"
              onClick={startRecording}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold transition"
            >
              <Mic className="w-3.5 h-3.5 text-amber-300" />
              {audioUrl ? 'Re-record Voice Note' : 'Record Voice Note'}
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold animate-pulse"
            >
              <Square className="w-3.5 h-3.5" />
              Stop ({seconds}s / 30s)
            </button>
          )}
        </div>
      </div>

      {uploading && (
        <div className="flex items-center gap-2 text-xs text-emerald-800 font-semibold">
          <Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading voice feedback...
        </div>
      )}

      {errorMsg && <p className="text-xs text-rose-600 font-medium">{errorMsg}</p>}

      {audioUrl && !recording && (
        <div className="flex items-center gap-2 bg-white p-2 rounded-lg border border-slate-200">
          <audio controls src={audioUrl} className="h-8 flex-1" />
          <button
            type="button"
            onClick={clearNote}
            title="Remove voice note"
            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
