import React, { useEffect, useRef, useState } from 'react';

const ASPECTS = [
  { value: '1 / 1', label: 'Square' },
  { value: '4 / 5', label: 'Portrait' },
  { value: '4 / 3', label: 'Landscape' },
  { value: '32 / 9', label: 'Wide' },
];

const MediaCropControl = ({ src, file, images, cropX = 50, cropY = 50, zoom = 1, aspectRatio = '4 / 3', onChange }) => {
  const drag = useRef(null);
  const [localSrc, setLocalSrc] = useState('');
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [failedSrc, setFailedSrc] = useState('');
  const files = !file ? [] : Array.isArray(file)
    ? file
    : (typeof FileList !== 'undefined' && file instanceof FileList) ? Array.from(file) : [file];
  const choices = images?.length ? images : files.map((imageFile) => ({ file: imageFile, label: imageFile.name }));
  const choiceKey = choices.map((choice) => choice.src || choice.file?.name || choice.label).join('|');
  const selectedChoice = choices[Math.min(selectedFileIndex, Math.max(0, choices.length - 1))];
  const selectedFile = selectedChoice?.file;
  const selectedSrc = selectedChoice?.src || src;

  useEffect(() => {
    setSelectedFileIndex(0);
  }, [choiceKey]);

  useEffect(() => {
    if (!selectedFile) {
      setLocalSrc('');
      return undefined;
    }
    const objectUrl = URL.createObjectURL(selectedFile);
    setLocalSrc(objectUrl);
    setFailedSrc('');
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  const onPointerDown = (event) => {
    if (!localSrc && !selectedSrc) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const bounds = event.currentTarget.getBoundingClientRect();
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      mode: event.target.closest('.media-crop-resize-handle') ? 'resize' : 'move',
      width: bounds.width,
      height: bounds.height,
    };
  };

  const onPointerMove = (event) => {
    if (!drag.current) return;
    const dx = event.clientX - drag.current.x;
    const dy = event.clientY - drag.current.y;
    if (drag.current.mode === 'resize') {
      const width = Math.max(120, drag.current.width + dx);
      const height = Math.max(90, drag.current.height + dy);
      const ratio = Math.max(0.45, Math.min(4.5, width / height));
      onChange({ mediaAspectRatio: `${ratio.toFixed(2)} / 1` });
      return;
    }
    const bounds = event.currentTarget.getBoundingClientRect();
    drag.current = { x: event.clientX, y: event.clientY };
    onChange({
      mediaCropX: Math.max(0, Math.min(100, cropX - (dx / bounds.width) * 100)),
      mediaCropY: Math.max(0, Math.min(100, cropY - (dy / bounds.height) * 100)),
    });
  };

  const clearDrag = () => { drag.current = null; };
  const normalizedSrc = typeof selectedSrc === 'string' && selectedSrc && !/^(https?:|blob:|data:|\/)/i.test(selectedSrc)
    ? `/uploads/${selectedSrc}`
    : selectedSrc;
  const previewSrc = localSrc || normalizedSrc;
  const imageFailed = previewSrc && failedSrc === previewSrc;

  return (
    <div className="media-crop-control">
      {choices.length > 1 && (
        <label className="media-crop-file-select">
          <span>Preview image</span>
          <select value={selectedFileIndex} onChange={(event) => setSelectedFileIndex(Number(event.target.value))}>
            {choices.map((choice, index) => <option key={`${choice.src || choice.file?.name || choice.label}-${index}`} value={index}>{choice.label || choice.file?.name || `Image ${index + 1}`}</option>)}
          </select>
        </label>
      )}
      {previewSrc && !imageFailed ? (
        <div
          className="media-crop-stage"
          style={{ aspectRatio }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={clearDrag}
          onPointerCancel={clearDrag}
          role="group"
          aria-label="Crop frame. Drag the image to reposition or drag the corner to resize the frame."
        >
          <img
            src={previewSrc}
            alt="Crop preview"
            draggable="false"
            onError={() => setFailedSrc(previewSrc)}
            style={{ objectPosition: `${cropX}% ${cropY}%`, transform: `scale(${zoom})` }}
          />
          <span className="media-crop-guides" aria-hidden="true"><i /><i /><i /><i /></span>
          <span className="media-crop-corners" aria-hidden="true"><i /><i /><i /><i /></span>
          <span className="media-crop-hint">Drag image to position</span>
          <button className="media-crop-resize-handle" type="button" aria-label="Drag to resize crop frame" title="Drag to resize crop frame"><i /></button>
        </div>
      ) : (
        <div className="media-crop-empty">{imageFailed ? 'This image could not be loaded. Choose another image or check its URL.' : 'Upload a cover image to preview your crop.'}</div>
      )}
      <div className="media-crop-aspects" role="group" aria-label="Crop aspect ratio">
        {ASPECTS.map((aspect) => (
          <button
            key={aspect.value}
            type="button"
            className={aspectRatio === aspect.value ? 'active' : ''}
            onClick={() => onChange({ mediaAspectRatio: aspect.value })}
          >
            {aspect.label}
          </button>
        ))}
      </div>
      <label className="media-crop-zoom">
        <span>Zoom</span>
        <input
          type="range"
          min="1"
          max="3"
          step="0.05"
          value={zoom}
          onChange={(event) => onChange({ mediaZoom: Number(event.target.value) })}
          aria-label="Crop zoom"
        />
      </label>
    </div>
  );
};

export default MediaCropControl;
