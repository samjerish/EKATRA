import { useCallback, useEffect, useRef, useState } from 'react';
import { Move, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

const VIEWPORT_SIZE = 260;
const OUTPUT_SIZE = 512;

interface AvatarCropModalProps {
  file: File | null;
  onClose: () => void;
  onSave: (croppedFile: File) => void;
  saving?: boolean;
}

export function AvatarCropModal({ file, onClose, onSave, saving = false }: AvatarCropModalProps) {
  const [imageUrl, setImageUrl] = useState<string>('');
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  useEffect(() => {
    if (!file) {
      setImageUrl('');
      setNaturalSize(null);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      return;
    }
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    setNaturalSize(null);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  const baseScale = naturalSize
    ? Math.max(VIEWPORT_SIZE / naturalSize.w, VIEWPORT_SIZE / naturalSize.h)
    : 1;

  const clampOffset = useCallback(
    (nextX: number, nextY: number, nextZoom: number) => {
      if (!naturalSize) return { x: 0, y: 0 };
      const scaledW = naturalSize.w * baseScale * nextZoom;
      const scaledH = naturalSize.h * baseScale * nextZoom;
      const maxX = Math.max(0, (scaledW - VIEWPORT_SIZE) / 2);
      const maxY = Math.max(0, (scaledH - VIEWPORT_SIZE) / 2);
      return {
        x: Math.min(maxX, Math.max(-maxX, nextX)),
        y: Math.min(maxY, Math.max(-maxY, nextY)),
      };
    },
    [naturalSize, baseScale],
  );

  const handleZoomChange = (nextZoom: number) => {
    const clampedZoom = Math.min(3, Math.max(1, Number(nextZoom.toFixed(2))));
    const ratio = zoom > 0 ? clampedZoom / zoom : 1;
    setZoom(clampedZoom);
    setOffset((prev) => clampOffset(prev.x * ratio, prev.y * ratio, clampedZoom));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!naturalSize) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      ox: offset.x,
      oy: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setOffset(clampOffset(dragStartRef.current.ox + dx, dragStartRef.current.oy + dy, zoom));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragging) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if capture was already released
      }
      setDragging(false);
      dragStartRef.current = null;
    }
  };

  const handleReset = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const handleSave = () => {
    const img = imgRef.current;
    if (!img || !naturalSize || !file) return;

    const canvas = document.createElement('canvas');
    canvas.width = OUTPUT_SIZE;
    canvas.height = OUTPUT_SIZE;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // White backdrop for transparent PNGs exported as JPEG
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const totalScale = baseScale * zoom;
    const displayedW = naturalSize.w * totalScale;
    const displayedH = naturalSize.h * totalScale;

    // Position of image top-left relative to the crop viewport
    const viewLeft = VIEWPORT_SIZE / 2 - displayedW / 2 + offset.x;
    const viewTop = VIEWPORT_SIZE / 2 - displayedH / 2 + offset.y;

    const srcX = Math.max(0, -viewLeft / totalScale);
    const srcY = Math.max(0, -viewTop / totalScale);
    const srcSize = VIEWPORT_SIZE / totalScale;
    const clampedSrcW = Math.min(naturalSize.w - srcX, srcSize);
    const clampedSrcH = Math.min(naturalSize.h - srcY, srcSize);

    const destRatio = OUTPUT_SIZE / VIEWPORT_SIZE;
    const destX = Math.max(0, viewLeft) * destRatio;
    const destY = Math.max(0, viewTop) * destRatio;
    const destW = clampedSrcW * totalScale * destRatio;
    const destH = clampedSrcH * totalScale * destRatio;

    ctx.drawImage(img, srcX, srcY, clampedSrcW, clampedSrcH, destX, destY, destW, destH);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const baseName = file.name.replace(/\.[^.]+$/, '') || 'profile';
        const cropped = new File([blob], `${baseName}.jpg`, { type: 'image/jpeg' });
        onSave(cropped);
      },
      'image/jpeg',
      0.92,
    );
  };

  const renderedW = naturalSize ? naturalSize.w * baseScale * zoom : VIEWPORT_SIZE;
  const renderedH = naturalSize ? naturalSize.h * baseScale * zoom : VIEWPORT_SIZE;

  return (
    <Modal
      open={Boolean(file)}
      onClose={saving ? () => {} : onClose}
      title="Adjust Profile Photo"
      description="Drag the image to reposition it inside the circle, and use the slider to zoom."
      maxWidth="max-w-md"
    >
      <div className="flex flex-col items-center gap-4">
        <div
          className={`relative overflow-hidden rounded-md border border-[#D1D5DB] bg-[#111827] select-none ${
            dragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          style={{
            width: VIEWPORT_SIZE,
            height: VIEWPORT_SIZE,
            touchAction: 'none',
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {imageUrl && (
            <img
              ref={imgRef}
              src={imageUrl}
              alt="Crop preview"
              draggable={false}
              onLoad={(e) => {
                const target = e.currentTarget;
                setNaturalSize({ w: target.naturalWidth, h: target.naturalHeight });
              }}
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: `${renderedW}px`,
                height: `${renderedH}px`,
                maxWidth: 'none',
                transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px)`,
                userSelect: 'none',
                pointerEvents: 'none',
              }}
            />
          )}

          {/* Circular framing mask */}
          <div
            className="pointer-events-none absolute inset-0 rounded-full border-2 border-white"
            style={{ boxShadow: '0 0 0 9999px rgba(10, 10, 10, 0.55)' }}
          />
        </div>

        <p className="inline-flex items-center gap-1.5 text-[11.5px] text-neutral-500">
          <Move className="h-3.5 w-3.5" /> Drag to move image
        </p>

        {/* Zoom controls */}
        <div className="flex w-full max-w-[280px] items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleZoomChange(zoom - 0.15)}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#D1D5DB] text-[#111827] hover:bg-[#F3F4F6]"
            aria-label="Zoom out"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => handleZoomChange(Number(e.target.value))}
            aria-label="Zoom level"
            className="h-1.5 w-full cursor-pointer accent-[#1D4ED8]"
          />
          <button
            type="button"
            onClick={() => handleZoomChange(zoom + 0.15)}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#D1D5DB] text-[#111827] hover:bg-[#F3F4F6]"
            aria-label="Zoom in"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
        </div>

        <div className="flex w-full flex-col-reverse gap-2 border-t border-[#E5E7EB] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 py-2 text-xs font-medium text-neutral-600 hover:bg-[#F3F4F6] hover:text-[#0A0A0A]"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="blue"
              onClick={handleSave}
              loading={saving}
              disabled={!naturalSize}
            >
              Save Photo
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
