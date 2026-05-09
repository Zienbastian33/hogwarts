'use client';

import { useState, useMemo } from 'react';
import dynamic from 'next/dynamic';

const PanoViewer = dynamic(() => import('./PanoViewer'), { ssr: false });

type Mode = 'prompt' | 'image';

export default function GeneratorForm() {
  const [mode, setMode] = useState<Mode>('prompt');
  const [prompt, setPrompt] = useState('');
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultBase64, setResultBase64] = useState<string | null>(null);

  const canGenerate = useMemo(() => {
    if (loading) return false;
    if (mode === 'prompt') return prompt.trim().length > 0;
    return imageDataUrl !== null;
  }, [loading, mode, prompt, imageDataUrl]);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === 'string') setImageDataUrl(result);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setResultBase64(null);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ mode, prompt, imageDataUrl }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Request failed');
      setResultBase64(json.imageBase64);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => setResultBase64(null);

  const handleDownload = () => {
    if (!resultBase64) return;
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${resultBase64}`;
    link.download = 'panorama.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const tabBtn = (active: boolean) =>
    `px-4 py-2 rounded-md text-sm font-medium transition ${
      active ? 'bg-neutral-100 text-neutral-900' : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
    }`;

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="flex gap-2 mb-4">
        <button className={tabBtn(mode === 'prompt')} onClick={() => setMode('prompt')} type="button">
          From prompt
        </button>
        <button className={tabBtn(mode === 'image')} onClick={() => setMode('image')} type="button">
          From image
        </button>
      </div>

      {mode === 'prompt' ? (
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={4}
          placeholder="Describe a scene, e.g. a misty forest at dawn with sunlight beams"
          className="w-full rounded-md bg-neutral-900 border border-neutral-800 p-3 text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-neutral-600"
        />
      ) : (
        <div className="space-y-3">
          <input
            type="file"
            accept="image/*"
            onChange={(e) => handleFile(e.target.files?.[0])}
            className="block w-full text-sm text-neutral-300 file:mr-3 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-neutral-100 file:text-neutral-900 file:cursor-pointer"
          />
          {imageDataUrl && (
            <img
              src={imageDataUrl}
              alt="preview"
              className="h-32 w-auto rounded-md border border-neutral-800 object-cover"
            />
          )}
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={2}
            placeholder="Optional: extra instructions for the conversion"
            className="w-full rounded-md bg-neutral-900 border border-neutral-800 p-3 text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-neutral-600"
          />
        </div>
      )}

      <button
        onClick={handleGenerate}
        disabled={!canGenerate}
        className="mt-4 w-full rounded-md bg-indigo-500 hover:bg-indigo-400 disabled:bg-neutral-700 disabled:text-neutral-500 text-white font-medium py-2.5 transition"
      >
        {loading ? 'Generating panorama (may take a minute)...' : 'Generate panorama'}
      </button>

      {error && <div className="mt-3 text-red-400 text-sm">{error}</div>}

      {resultBase64 && (
        <div className="fixed inset-0 z-50">
          <PanoViewer imageBase64={resultBase64} onClose={handleClose} />
          <div className="absolute top-4 right-4 z-10 flex gap-2">
            <button
              onClick={handleDownload}
              className="rounded-md bg-neutral-100 text-neutral-900 px-3 py-1.5 text-sm font-medium hover:bg-white"
              type="button"
            >
              Download
            </button>
            <button
              onClick={handleClose}
              className="rounded-md bg-neutral-900/80 text-neutral-100 border border-neutral-700 px-3 py-1.5 text-sm font-medium hover:bg-neutral-800"
              type="button"
              aria-label="Close"
            >
              X
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
