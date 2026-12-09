import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eraser,
  FolderHeart,
  PaintBucket,
  Paintbrush,
  Pencil,
  Printer,
  Redo2,
  RotateCcw,
  Save,
  ShieldAlert,
  Sparkles,
  Trash2,
  Undo2,
  Volume2,
} from 'lucide-react';
import type { KgClassLevel } from '../../types';
import {
  KG_DRAWING_CATEGORIES,
  KG_DRAWING_COLOURS,
  type KgDrawingCategoryId,
  type KgDrawingTemplateItem,
} from '../../data/kg/kgPhase4DrawingData';
import type { KgLanguageCode } from '../../data/kg/kgPhase3RhymesAndStoriesData';
import { getMergedKgDrawingTemplates } from '../../services/kgCmsFirestoreService';
import { kgAudioService } from '../../services/kgAudioService';
import {
  deleteKgSavedDrawing,
  loadKgSavedDrawings,
  recordKgDrawingCompleted,
  saveKgDrawingArtwork,
  type KgPhase1ProgressState,
  type KgSavedDrawingEntry,
} from '../../services/kgProgressService';

export interface KgDrawingColouringSectionViewProps {
  kgClass: KgClassLevel;
  classDisplayName: string;
  studentId: string;
  studentName: string;
  progress: KgPhase1ProgressState;
  isAdminPreview?: boolean;
  canDownloadOrPrint?: boolean;
  cmsRevision: number;
  onProgressChange: (next: KgPhase1ProgressState) => void;
}

type DrawingMode = 'gallery' | 'studio' | 'portfolio';
type DrawingTool = 'bucket' | 'brush' | 'pencil' | 'eraser';

const CANVAS_W = 800;
const CANVAS_H = 600;
const BRUSH_SIZES = [
  { id: 's', label: 'Small', px: 6 },
  { id: 'm', label: 'Medium', px: 14 },
  { id: 'l', label: 'Big', px: 24 },
  { id: 'xl', label: 'Jumbo', px: 36 },
] as const;

function sanitizeSvgForDrawing(rawSvg: string): string {
  if (!rawSvg) return '';
  return rawSvg
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son\w+="[^"]*"/gi, '')
    .replace(/\son\w+='[^']*'/gi, '')
    .replace(/javascript:/gi, '');
}

function hexToRgba(hex: string): [number, number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255, 255];
}

export const KgDrawingColouringSectionView: React.FC<KgDrawingColouringSectionViewProps> = ({
  kgClass,
  classDisplayName,
  studentId,
  studentName,
  progress,
  isAdminPreview = false,
  canDownloadOrPrint = true,
  cmsRevision,
  onProgressChange,
}) => {
  const [mode, setMode] = useState<DrawingMode>('gallery');
  const [activeCategory, setActiveCategory] = useState<KgDrawingCategoryId | 'all'>('all');
  const [activeLang, setActiveLang] = useState<KgLanguageCode>('en-IN');

  const templates = useMemo(() => {
    void cmsRevision;
    return getMergedKgDrawingTemplates(kgClass, { includeUnpublished: false });
  }, [kgClass, cmsRevision]);

  const categoriesForClass = useMemo(() => {
    const usedIds = new Set(templates.map((t) => t.category));
    return KG_DRAWING_CATEGORIES.filter((c) => usedIds.has(c.id));
  }, [templates]);

  const filteredTemplates = useMemo(() => {
    if (activeCategory === 'all') return templates;
    return templates.filter((t) => t.category === activeCategory);
  }, [templates, activeCategory]);

  // Studio canvas state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const templateOverlayImgRef = useRef<HTMLImageElement | null>(null);
  const [activeTemplate, setActiveTemplate] = useState<KgDrawingTemplateItem | null>(null);
  const [artworkTitle, setArtworkTitle] = useState<string>('My Freehand Drawing');
  const [currentTool, setCurrentTool] = useState<DrawingTool>('bucket');
  const [selectedColorHex, setSelectedColorHex] = useState<string>(KG_DRAWING_COLOURS[0].hex);
  const [brushSizePx, setBrushSizePx] = useState<number>(14);
  const [isPointerDown, setIsPointerDown] = useState<boolean>(false);

  // Undo/Redo stack
  const [history, setHistory] = useState<ImageData[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);

  // Guided steps & Connect-the-dots state
  const [guidedStepIdx, setGuidedStepIdx] = useState<number>(0);
  const [nextDotOrder, setNextDotOrder] = useState<number>(1);
  const [connectedOrders, setConnectedOrders] = useState<number[]>([]);

  // Portfolio & Modals
  const [savedDrawings, setSavedDrawings] = useState<KgSavedDrawingEntry[]>(() =>
    loadKgSavedDrawings(studentId, kgClass, isAdminPreview)
  );
  const [showClearConfirmModal, setShowClearConfirmModal] = useState<boolean>(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  useEffect(() => {
    setSavedDrawings(loadKgSavedDrawings(studentId, kgClass, isAdminPreview));
    setMode('gallery');
    setActiveCategory('all');
    setActiveTemplate(null);
  }, [studentId, kgClass, isAdminPreview]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3400);
  }, []);

  const pushHistorySnapshot = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
    setHistory((prev) => {
      const sliced = prev.slice(0, historyIndex + 1);
      const next = [...sliced, snap].slice(-25);
      setHistoryIndex(next.length - 1);
      return next;
    });
  }, [historyIndex]);

  const resetCanvasToTemplateOrBlank = useCallback(
    (template: KgDrawingTemplateItem | null, customTitle?: string) => {
      setActiveTemplate(template);
      setArtworkTitle(
        customTitle || (template ? template.title : `My ${classDisplayName} Drawing`)
      );
      setGuidedStepIdx(0);
      setNextDotOrder(1);
      setConnectedOrders([]);
      setErrorNotice(null);
      setCurrentTool(
        template && template.activityType !== 'creative_challenge' && !template.connectDots
          ? 'bucket'
          : 'brush'
      );

      setTimeout(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        templateOverlayImgRef.current = null;

        if (!template) {
          const initialSnap = ctx.getImageData(0, 0, canvas.width, canvas.height);
          setHistory([initialSnap]);
          setHistoryIndex(0);
          return;
        }

        if (template.customImageUrl) {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            templateOverlayImgRef.current = img;
            const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
            setHistory([snap]);
            setHistoryIndex(0);
          };
          img.src = template.customImageUrl;
          return;
        }

        const safeSvg = sanitizeSvgForDrawing(template.svgOutline);
        const svgBlob = new Blob([safeSvg], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);
        const img = new Image();
        img.onload = () => {
          templateOverlayImgRef.current = img;
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          URL.revokeObjectURL(url);
          const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
          setHistory([snap]);
          setHistoryIndex(0);
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
          setHistory([snap]);
          setHistoryIndex(0);
        };
        img.src = url;
      }, 60);
    },
    [classDisplayName]
  );

  const handleOpenTemplate = (tpl: KgDrawingTemplateItem) => {
    setMode('studio');
    resetCanvasToTemplateOrBlank(tpl);
    const spokenTitle =
      activeLang === 'hi-IN' ? tpl.titleHi : activeLang === 'mr-IN' ? tpl.titleMr : tpl.title;
    void kgAudioService.playPronunciation(spokenTitle, { lang: activeLang });
  };

  const handleOpenFreehand = () => {
    setMode('studio');
    resetCanvasToTemplateOrBlank(null, `${studentName}'s Free Drawing`);
  };

  const handleReopenSavedDrawing = (entry: KgSavedDrawingEntry) => {
    const matchedTemplate = entry.templateId
      ? templates.find((t) => t.id === entry.templateId) || null
      : null;
    setActiveTemplate(matchedTemplate);
    setArtworkTitle(entry.title);
    setMode('studio');
    setCurrentTool('brush');
    setErrorNotice(null);

    setTimeout(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      const img = new Image();
      img.onload = () => {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        templateOverlayImgRef.current = null;
        const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
        setHistory([snap]);
        setHistoryIndex(0);
      };
      img.src = entry.dataUrl;
    }, 60);
  };

  // Scanline Flood Fill (Real Enclosed Pixel Bucket Algorithm)
  const executeFloodFill = useCallback(
    (rawX: number, rawY: number, fillHex: string) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      const width = canvas.width;
      const height = canvas.height;
      const imageData = ctx.getImageData(0, 0, width, height);
      const data = imageData.data;

      let startX = Math.max(0, Math.min(width - 1, Math.floor(rawX)));
      let startY = Math.max(0, Math.min(height - 1, Math.floor(rawY)));

      const [fillR, fillG, fillB, fillA] = hexToRgba(fillHex);

      const getIdx = (x: number, y: number) => (y * width + x) * 4;
      const isDarkOutline = (idx: number) => {
        const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
        return lum < 95 && data[idx + 3] > 180;
      };

      // If pointer lands directly on a dark border stroke, nudge up to 6px toward an open interior
      let startIdx = getIdx(startX, startY);
      if (isDarkOutline(startIdx)) {
        let nudged = false;
        for (let dist = 1; dist <= 6 && !nudged; dist++) {
          const candidates = [
            [startX + dist, startY],
            [startX - dist, startY],
            [startX, startY + dist],
            [startX, startY - dist],
          ];
          for (const [cx, cy] of candidates) {
            if (cx >= 0 && cx < width && cy >= 0 && cy < height) {
              const cIdx = getIdx(cx, cy);
              if (!isDarkOutline(cIdx)) {
                startX = cx;
                startY = cy;
                startIdx = cIdx;
                nudged = true;
                break;
              }
            }
          }
        }
        if (!nudged) return;
      }

      const startR = data[startIdx];
      const startG = data[startIdx + 1];
      const startB = data[startIdx + 2];
      const startA = data[startIdx + 3];

      if (
        Math.abs(startR - fillR) < 8 &&
        Math.abs(startG - fillG) < 8 &&
        Math.abs(startB - fillB) < 8 &&
        Math.abs(startA - fillA) < 8
      ) {
        return;
      }

      const matchesTarget = (idx: number) => {
        if (isDarkOutline(idx)) return false;
        const dr = Math.abs(data[idx] - startR);
        const dg = Math.abs(data[idx + 1] - startG);
        const db = Math.abs(data[idx + 2] - startB);
        const da = Math.abs(data[idx + 3] - startA);
        return dr + dg + db + da < 72;
      };

      const visited = new Uint8Array(width * height);
      const stack: number[] = [startX, startY];

      while (stack.length > 0) {
        const y = stack.pop()!;
        const x = stack.pop()!;
        let lx = x;

        while (lx >= 0 && !visited[y * width + lx] && matchesTarget(getIdx(lx, y))) {
          lx--;
        }
        lx++;

        let spanAbove = false;
        let spanBelow = false;

        while (lx < width && !visited[y * width + lx] && matchesTarget(getIdx(lx, y))) {
          const pos = y * width + lx;
          visited[pos] = 1;
          const pIdx = pos * 4;
          data[pIdx] = fillR;
          data[pIdx + 1] = fillG;
          data[pIdx + 2] = fillB;
          data[pIdx + 3] = fillA;

          if (y > 0) {
            const upIdx = getIdx(lx, y - 1);
            const upMatch = !visited[(y - 1) * width + lx] && matchesTarget(upIdx);
            if (!spanAbove && upMatch) {
              stack.push(lx, y - 1);
              spanAbove = true;
            } else if (spanAbove && !upMatch) {
              spanAbove = false;
            }
          }

          if (y < height - 1) {
            const dnIdx = getIdx(lx, y + 1);
            const dnMatch = !visited[(y + 1) * width + lx] && matchesTarget(dnIdx);
            if (!spanBelow && dnMatch) {
              stack.push(lx, y + 1);
              spanBelow = true;
            } else if (spanBelow && !dnMatch) {
              spanBelow = false;
            }
          }
          lx++;
        }
      }

      ctx.putImageData(imageData, 0, 0);

      // Re-composite crisp SVG outline overlay so borders stay razor-sharp after fills
      if (templateOverlayImgRef.current && !activeTemplate?.customImageUrl) {
        ctx.drawImage(templateOverlayImgRef.current, 0, 0, width, height);
      }

      pushHistorySnapshot(ctx, canvas);
    },
    [activeTemplate?.customImageUrl, pushHistorySnapshot]
  );

  const getCanvasCoordinates = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const coords = getCanvasCoordinates(e);
    if (currentTool === 'bucket') {
      executeFloodFill(coords.x, coords.y, selectedColorHex);
      return;
    }

    setIsPointerDown(true);
    ctx.beginPath();
    ctx.moveTo(coords.x, coords.y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = currentTool === 'pencil' ? 3 : brushSizePx;
    ctx.strokeStyle = currentTool === 'eraser' ? '#FFFFFF' : selectedColorHex;
    // Draw initial dot on tap
    ctx.lineTo(coords.x + 0.01, coords.y + 0.01);
    ctx.stroke();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isPointerDown) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const coords = getCanvasCoordinates(e);
    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
  };

  const handlePointerUpOrCancel = () => {
    if (!isPointerDown) return;
    setIsPointerDown(false);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.closePath();
    pushHistorySnapshot(ctx, canvas);
  };

  const handleUndo = () => {
    if (historyIndex <= 0) return;
    const nextIdx = historyIndex - 1;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.putImageData(history[nextIdx], 0, 0);
    setHistoryIndex(nextIdx);
  };

  const handleRedo = () => {
    if (historyIndex >= history.length - 1) return;
    const nextIdx = historyIndex + 1;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.putImageData(history[nextIdx], 0, 0);
    setHistoryIndex(nextIdx);
  };

  const handleConnectDotTap = (dotOrder: number) => {
    if (!activeTemplate?.connectDots) return;
    if (dotOrder !== nextDotOrder) {
      kgAudioService.playCardFlipSound();
      setErrorNotice(`Tap dot number ${nextDotOrder} next!`);
      return;
    }
    setErrorNotice(null);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    const sorted = [...activeTemplate.connectDots].sort((a, b) => a.order - b.order);
    const currentDot = sorted.find((d) => d.order === dotOrder);

    if (canvas && ctx && currentDot && dotOrder > 1) {
      const prevDot = sorted.find((d) => d.order === dotOrder - 1);
      if (prevDot) {
        ctx.save();
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(prevDot.x, prevDot.y);
        ctx.lineTo(currentDot.x, currentDot.y);
        ctx.stroke();

        // Auto-close polygon when final dot completes (creates enclosed region for Bucket Fill!)
        if (dotOrder === sorted.length && sorted.length >= 3) {
          ctx.beginPath();
          ctx.moveTo(currentDot.x, currentDot.y);
          ctx.lineTo(sorted[0].x, sorted[0].y);
          ctx.stroke();
        }
        ctx.restore();
        pushHistorySnapshot(ctx, canvas);
      }
    }

    kgAudioService.playCardFlipSound();
    setConnectedOrders((prev) => [...prev, dotOrder]);
    if (dotOrder === sorted.length) {
      setNextDotOrder(dotOrder + 1);
      setCurrentTool('bucket');
      kgAudioService.playSuccessChime();
      showToast('Dots connected! Now pick any colour and tap inside with the Bucket tool!');
    } else {
      setNextDotOrder(dotOrder + 1);
    }
  };

  const handleSelectColour = (col: (typeof KG_DRAWING_COLOURS)[number]) => {
    setSelectedColorHex(col.hex);
    if (currentTool === 'eraser') {
      setCurrentTool('bucket');
    }
    const text =
      activeLang === 'hi-IN' ? col.audioHi : activeLang === 'mr-IN' ? col.audioMr : col.audioEn;
    void kgAudioService.playPronunciation(text, { lang: activeLang });
  };

  const handleSaveDrawing = () => {
    if (isAdminPreview) {
      setErrorNotice('Read-Only Admin Preview: Saving student artworks is disabled in Preview Mode.');
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      const webpUrl = canvas.toDataURL('image/webp', 0.78);
      const dataUrl = webpUrl.length > 10 && webpUrl.startsWith('data:image/webp')
        ? webpUrl
        : canvas.toDataURL('image/jpeg', 0.72);
      const entryId = `kg-draw-${Date.now()}`;
      const drawingKey = activeTemplate ? activeTemplate.id : `freehand-${Date.now()}`;
      const entry: KgSavedDrawingEntry = {
        id: entryId,
        studentId,
        kgClass,
        templateId: activeTemplate?.id,
        title: artworkTitle.trim() || 'My Artwork',
        mode: activeTemplate
          ? activeTemplate.activityType === 'connect_dots'
            ? 'connect_dots'
            : activeTemplate.activityType === 'guided_step'
              ? 'guided_step'
              : activeTemplate.activityType === 'pattern_colour'
                ? 'pattern_colour'
                : 'template'
          : 'freehand',
        dataUrl,
        createdAt: new Date().toISOString(),
      };
      const updatedList = saveKgDrawingArtwork(studentId, kgClass, entry, false);
      setSavedDrawings(updatedList);
      const nextProgress = recordKgDrawingCompleted(
        progress,
        drawingKey,
        updatedList.length,
        false
      );
      onProgressChange(nextProgress);
      kgAudioService.playSuccessChime();
      showToast('Hooray! Drawing saved to your Portfolio & Progress!');
    } catch {
      setErrorNotice('Could not save drawing cleanly. Please try again.');
    }
  };

  const handleDownloadPng = () => {
    if (isAdminPreview) {
      setErrorNotice('Read-Only Admin Preview: Download is disabled in Preview Mode.');
      return;
    }
    if (!canDownloadOrPrint) {
      setErrorNotice('Download is restricted under your current plan access settings.');
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      const safeName = (artworkTitle || 'mystudyzone-kg-drawing')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-');
      link.href = dataUrl;
      link.download = `${safeName}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Drawing downloaded as PNG!');
    } catch {
      setErrorNotice('Unable to download PNG from browser canvas.');
    }
  };

  const handlePrintArtwork = () => {
    if (isAdminPreview) {
      setErrorNotice('Read-Only Admin Preview: Print is disabled in Preview Mode.');
      return;
    }
    if (!canDownloadOrPrint) {
      setErrorNotice('Printing is restricted under your current plan access settings.');
      return;
    }
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  const handleDeleteSaved = (id: string) => {
    if (isAdminPreview) return;
    const next = deleteKgSavedDrawing(studentId, kgClass, id, false);
    setSavedDrawings(next);
    setPendingDeleteId(null);
    showToast('Saved drawing removed from portfolio.');
  };

  const activeTemplateTitle = activeTemplate
    ? activeLang === 'hi-IN'
      ? activeTemplate.titleHi
      : activeLang === 'mr-IN'
        ? activeTemplate.titleMr
        : activeTemplate.title
    : artworkTitle;

  const activeTemplateInstruction = activeTemplate
    ? activeLang === 'hi-IN'
      ? activeTemplate.instructionHi
      : activeLang === 'mr-IN'
        ? activeTemplate.instructionMr
        : activeTemplate.instruction
    : 'Use Brush, Bucket, and Colours to paint anything you imagine!';

  const dotStepProgressTotal = activeTemplate?.connectDots?.length || 0;
  const allDotsConnected =
    dotStepProgressTotal > 0 && connectedOrders.length >= dotStepProgressTotal;

  return (
    <div className="space-y-5">
      {/* Header & Sub-Navigation */}
      <div className="bg-white rounded-[2rem] p-5 sm:p-6 border-4 border-pink-200 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-pink-100 text-pink-900 border border-pink-300 text-xs font-black uppercase">
              🎨 Drawing &amp; Colouring • {classDisplayName}
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-black">
              {progress.completedDrawingIds.length} Completed • {savedDrawings.length} Saved
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-display font-black text-slate-900">
            Visual Art, Colouring &amp; Guided Drawing Studio
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Language Switcher (Strictly Separated EN/HI/MR Audio) */}
          <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200">
            {(
              [
                { code: 'en-IN', label: 'EN' },
                { code: 'hi-IN', label: 'हिंदी' },
                { code: 'mr-IN', label: 'मराठी' },
              ] as const
            ).map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setActiveLang(l.code)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer transition-all ${
                  activeLang === l.code
                    ? 'bg-pink-600 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-white'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setMode('gallery')}
            className={`px-4 py-2 rounded-2xl text-xs font-black border-2 cursor-pointer transition-all ${
              mode === 'gallery'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-800 border-slate-200 hover:bg-pink-50'
            }`}
          >
            🖼️ Templates ({templates.length})
          </button>

          <button
            type="button"
            onClick={handleOpenFreehand}
            className={`px-4 py-2 rounded-2xl text-xs font-black border-2 cursor-pointer transition-all ${
              mode === 'studio' && !activeTemplate
                ? 'bg-pink-600 text-white border-pink-600'
                : 'bg-pink-50 text-pink-900 border-pink-200 hover:bg-pink-100'
            }`}
          >
            ✏️ Free Draw
          </button>

          <button
            type="button"
            onClick={() => setMode('portfolio')}
            className={`px-4 py-2 rounded-2xl text-xs font-black border-2 cursor-pointer transition-all flex items-center gap-1.5 ${
              mode === 'portfolio'
                ? 'bg-amber-500 text-white border-amber-500'
                : 'bg-amber-50 text-amber-950 border-amber-200 hover:bg-amber-100'
            }`}
          >
            <FolderHeart className="w-4 h-4" />
            <span>My Art ({savedDrawings.length})</span>
          </button>
        </div>
      </div>

      {/* Notices & Toast */}
      {toastMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-600 text-white font-black text-xs sm:text-sm flex items-center gap-2 shadow-md">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
      {errorNotice && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-950 font-black text-xs sm:text-sm flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />
            <span>{errorNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorNotice(null)}
            className="px-2.5 py-1 rounded-lg bg-amber-200 text-amber-950 text-xs font-black cursor-pointer"
          >
            OK
          </button>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODE 1: CLASS-SPECIFIC TEMPLATE GALLERY */}
      {/* ==================================================================== */}
      {mode === 'gallery' && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl p-4 border-2 border-slate-200 flex items-center gap-2 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer transition-all ${
                activeCategory === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              ✨ All {classDisplayName} ({templates.length})
            </button>
            {categoriesForClass.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer transition-all flex items-center gap-1.5 ${
                  activeCategory === cat.id
                    ? 'bg-pink-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-pink-50'
                }`}
              >
                <span>{cat.emoji}</span>
                <span>
                  {activeLang === 'hi-IN'
                    ? cat.labelHi
                    : activeLang === 'mr-IN'
                      ? cat.labelMr
                      : cat.label}
                </span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredTemplates.map((tpl) => {
              const isDone = progress.completedDrawingIds.includes(tpl.id);
              const titleText =
                activeLang === 'hi-IN' ? tpl.titleHi : activeLang === 'mr-IN' ? tpl.titleMr : tpl.title;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleOpenTemplate(tpl)}
                  className="group bg-white rounded-3xl border-4 border-pink-100 hover:border-pink-400 p-4 text-left shadow-sm hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between gap-3"
                >
                  <div className="w-full h-44 rounded-2xl bg-slate-50 border-2 border-slate-100 p-3 flex items-center justify-center relative overflow-hidden">
                    {tpl.customImageUrl ? (
                      <img
                        src={tpl.customImageUrl}
                        alt={tpl.title}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div
                        className="w-full h-full flex items-center justify-center [&>svg]:max-w-full [&>svg]:max-h-full"
                        dangerouslySetInnerHTML={{ __html: sanitizeSvgForDrawing(tpl.svgOutline) }}
                      />
                    )}
                    {isDone && (
                      <span className="absolute top-2 right-2 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-black shadow-xs">
                        ✓ Saved
                      </span>
                    )}
                    <span className="absolute bottom-2 left-2 px-2.5 py-0.5 rounded-full bg-white/90 border border-slate-200 text-slate-800 text-[10px] font-black">
                      {tpl.emoji} {tpl.activityType.replace('_', ' ')}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm sm:text-base font-display font-black text-slate-900 group-hover:text-pink-700">
                      {titleText}
                    </h3>
                    <p className="text-xs font-bold text-slate-600 mt-0.5 line-clamp-2">
                      {activeLang === 'hi-IN'
                        ? tpl.instructionHi
                        : activeLang === 'mr-IN'
                          ? tpl.instructionMr
                          : tpl.instruction}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODE 2: INTERACTIVE DRAWING & COLOURING CANVAS STUDIO */}
      {/* ==================================================================== */}
      {mode === 'studio' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left / Main Interactive Canvas */}
          <div className="lg:col-span-8 bg-white rounded-[2rem] p-4 sm:p-5 border-4 border-pink-200 shadow-lg space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base sm:text-xl font-display font-black text-slate-900 flex items-center gap-2">
                  <span>{activeTemplate?.emoji || '🎨'}</span>
                  <span>{activeTemplateTitle}</span>
                </h3>
                <p className="text-xs font-bold text-slate-600">{activeTemplateInstruction}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  void kgAudioService.playPronunciation(activeTemplateInstruction, {
                    lang: activeLang,
                  })
                }
                className="px-3.5 py-2 rounded-2xl bg-yellow-300 hover:bg-yellow-200 text-slate-950 font-black text-xs flex items-center gap-1.5 border border-yellow-500 cursor-pointer shrink-0"
              >
                <Volume2 className="w-4 h-4" />
                <span>Hear Guide</span>
              </button>
            </div>

            {/* Guided Step-by-Step Bar (if LKG/UKG template includes steps) */}
            {activeTemplate?.guidedSteps && activeTemplate.guidedSteps.length > 0 && (
              <div className="p-3.5 rounded-2xl bg-sky-50 border-2 border-sky-200 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Sparkles className="w-5 h-5 text-sky-600 shrink-0" />
                  <p className="text-xs sm:text-sm font-black text-sky-950">
                    {activeTemplate.guidedSteps[guidedStepIdx]}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={guidedStepIdx === 0}
                    onClick={() => setGuidedStepIdx((i) => Math.max(0, i - 1))}
                    className="p-1.5 rounded-xl bg-white border border-sky-300 disabled:opacity-40 cursor-pointer"
                    aria-label="Previous drawing step"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-black text-sky-900 px-1">
                    {guidedStepIdx + 1}/{activeTemplate.guidedSteps.length}
                  </span>
                  <button
                    type="button"
                    disabled={guidedStepIdx >= activeTemplate.guidedSteps.length - 1}
                    onClick={() =>
                      setGuidedStepIdx((i) =>
                        Math.min((activeTemplate.guidedSteps?.length || 1) - 1, i + 1)
                      )
                    }
                    className="p-1.5 rounded-xl bg-white border border-sky-300 disabled:opacity-40 cursor-pointer"
                    aria-label="Next drawing step"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Connect-the-Dots Status Bar (if UKG connect_dots template) */}
            {activeTemplate?.connectDots && activeTemplate.connectDots.length > 0 && (
              <div className="p-3 rounded-2xl bg-amber-50 border-2 border-amber-300 flex flex-wrap items-center justify-between gap-2 text-xs font-black text-amber-950">
                <span>
                  {allDotsConnected
                    ? '✅ All dots connected! Now use the Bucket tool to colour your shape!'
                    : `🔢 Connect the Dots in order: Tap Dot #${nextDotOrder} of ${dotStepProgressTotal}`}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-white border border-amber-300">
                  {connectedOrders.length} / {dotStepProgressTotal} Joined
                </span>
              </div>
            )}

            {/* Responsive 4:3 Canvas Surface with Optional Connect-the-Dots Overlay */}
            <div className="relative w-full aspect-[4/3] bg-white rounded-3xl border-4 border-slate-200 shadow-inner overflow-hidden select-none">
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUpOrCancel}
                onPointerLeave={handlePointerUpOrCancel}
                onPointerCancel={handlePointerUpOrCancel}
                style={{ touchAction: 'none' }}
                className="w-full h-full block cursor-crosshair"
              />

              {/* Interactive Connect-the-Dots Overlay */}
              {activeTemplate?.connectDots && !allDotsConnected && (
                <div className="absolute inset-0 pointer-events-none">
                  {activeTemplate.connectDots.map((dot) => {
                    const isJoined = connectedOrders.includes(dot.order);
                    const isNext = dot.order === nextDotOrder;
                    return (
                      <button
                        key={dot.order}
                        type="button"
                        onClick={() => handleConnectDotTap(dot.order)}
                        style={{
                          left: `${(dot.x / CANVAS_W) * 100}%`,
                          top: `${(dot.y / CANVAS_H) * 100}%`,
                        }}
                        className={`pointer-events-auto -translate-x-1/2 -translate-y-1/2 absolute w-8 h-8 sm:w-9 sm:h-9 rounded-full font-black text-xs border-2 flex items-center justify-center shadow-md transition-transform cursor-pointer ${
                          isJoined
                            ? 'bg-emerald-500 text-white border-white scale-90'
                            : isNext
                              ? 'bg-amber-400 text-slate-950 border-slate-900 scale-110 animate-pulse'
                              : 'bg-white text-slate-900 border-slate-700 hover:scale-105'
                        }`}
                      >
                        {dot.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Action Bar: Undo / Redo / Clear Modal / Save / Download / Print */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={historyIndex <= 0}
                  className="px-3.5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-900 font-black text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Undo2 className="w-4 h-4" />
                  <span>Undo</span>
                </button>
                <button
                  type="button"
                  onClick={handleRedo}
                  disabled={historyIndex >= history.length - 1}
                  className="px-3.5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-900 font-black text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Redo2 className="w-4 h-4" />
                  <span>Redo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowClearConfirmModal(true)}
                  className="px-3.5 py-2.5 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 font-black text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Clear Canvas</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveDrawing}
                  className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Drawing</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  disabled={isAdminPreview || !canDownloadOrPrint}
                  className="px-3.5 py-2.5 rounded-2xl bg-sky-600 hover:bg-sky-700 disabled:opacity-45 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer"
                  title={
                    isAdminPreview
                      ? 'Disabled in read-only Admin Preview'
                      : 'Download PNG'
                  }
                >
                  <Download className="w-4 h-4" />
                  <span>PNG</span>
                </button>
                <button
                  type="button"
                  onClick={handlePrintArtwork}
                  disabled={isAdminPreview || !canDownloadOrPrint}
                  className="px-3.5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-45 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer"
                  title={
                    isAdminPreview
                      ? 'Disabled in read-only Admin Preview'
                      : 'Print Drawing'
                  }
                >
                  <Printer className="w-4 h-4" />
                  <span>Print</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Sidebar: Tools, Brush Sizes & EN/HI/MR Colour Palette */}
          <div className="lg:col-span-4 space-y-4">
            {/* Title Editor */}
            {!activeTemplate && (
              <div className="bg-white rounded-3xl p-4 border-2 border-slate-200 shadow-xs space-y-2">
                <label className="text-xs font-black uppercase text-slate-600 block">
                  Artwork Title
                </label>
                <input
                  type="text"
                  value={artworkTitle}
                  onChange={(e) => setArtworkTitle(e.target.value)}
                  maxLength={60}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-sm font-bold text-slate-900"
                />
              </div>
            )}

            {/* Tool Selector */}
            <div className="bg-white rounded-3xl p-4 border-2 border-indigo-200 shadow-xs space-y-3">
              <p className="text-xs font-black uppercase tracking-wider text-indigo-900">
                1. Pick Your Tool
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {(
                  [
                    { id: 'bucket', label: 'Bucket Fill', icon: PaintBucket, hint: 'Fill inside lines' },
                    { id: 'brush', label: 'Paint Brush', icon: Paintbrush, hint: 'Smooth colour' },
                    { id: 'pencil', label: 'Pencil', icon: Pencil, hint: 'Draw lines' },
                    { id: 'eraser', label: 'Eraser', icon: Eraser, hint: 'Rub cleanly' },
                  ] as const
                ).map((tool) => {
                  const Icon = tool.icon;
                  const active = currentTool === tool.id;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => setCurrentTool(tool.id)}
                      className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                        active
                          ? 'bg-indigo-600 text-white border-indigo-700 shadow-md scale-[1.02]'
                          : 'bg-slate-50 hover:bg-indigo-50 text-slate-900 border-slate-200'
                      }`}
                    >
                      <Icon className="w-5 h-5 shrink-0" />
                      <div>
                        <span className="text-xs font-black block">{tool.label}</span>
                        <span
                          className={`text-[10px] font-bold block ${
                            active ? 'text-indigo-100' : 'text-slate-500'
                          }`}
                        >
                          {tool.hint}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Brush / Eraser Size */}
              {(currentTool === 'brush' || currentTool === 'eraser') && (
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <p className="text-[11px] font-black uppercase text-slate-500">
                    Brush Size
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {BRUSH_SIZES.map((sz) => (
                      <button
                        key={sz.id}
                        type="button"
                        onClick={() => setBrushSizePx(sz.px)}
                        className={`py-2 rounded-xl border-2 text-xs font-black cursor-pointer ${
                          brushSizePx === sz.px
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        {sz.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Colour Palette with Language Identification */}
            <div className="bg-white rounded-3xl p-4 border-2 border-amber-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-black uppercase tracking-wider text-amber-900">
                  2. Tap a Colour &amp; Hear Its Name
                </p>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 gap-2">
                {KG_DRAWING_COLOURS.map((col) => {
                  const isSelected = selectedColorHex === col.hex && currentTool !== 'eraser';
                  const displayName =
                    activeLang === 'hi-IN'
                      ? col.nameHi
                      : activeLang === 'mr-IN'
                        ? col.nameMr
                        : col.nameEn;
                  return (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => handleSelectColour(col)}
                      className={`p-2 rounded-2xl border-2 flex flex-col items-center gap-1 transition-all cursor-pointer ${
                        isSelected
                          ? 'border-slate-900 bg-amber-50 scale-105 shadow-md'
                          : 'border-slate-200 bg-white hover:border-amber-300'
                      }`}
                    >
                      <span
                        className="w-8 h-8 rounded-full border-2 border-slate-300 shadow-inner block"
                        style={{ backgroundColor: col.hex }}
                      />
                      <span className="text-[11px] font-black text-slate-900 truncate w-full text-center">
                        {displayName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODE 3: SAVED DRAWINGS PORTFOLIO */}
      {/* ==================================================================== */}
      {mode === 'portfolio' && (
        <div className="bg-white rounded-[2rem] p-5 sm:p-7 border-4 border-amber-200 shadow-md space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-xl font-display font-black text-slate-900">
                {studentName}&apos;s {classDisplayName} Art Gallery
              </h3>
              <p className="text-xs font-bold text-slate-600">
                Tap any saved artwork to continue painting or download it!
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMode('gallery')}
              className="px-4 py-2 rounded-2xl bg-pink-600 hover:bg-pink-700 text-white text-xs font-black cursor-pointer"
            >
              + Colour New Picture
            </button>
          </div>

          {savedDrawings.length === 0 ? (
            <div className="p-10 rounded-3xl bg-amber-50 border-2 border-dashed border-amber-300 text-center space-y-3">
              <span className="text-5xl block">🖼️</span>
              <p className="text-base font-display font-black text-slate-900">
                No Saved Drawings Yet in {classDisplayName}
              </p>
              <p className="text-xs font-bold text-slate-600 max-w-md mx-auto">
                Pick a colouring template or open Free Draw, colour it nicely, and click Save Drawing!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {savedDrawings.map((item) => (
                <div
                  key={item.id}
                  className="bg-slate-50 rounded-3xl border-2 border-slate-200 overflow-hidden flex flex-col justify-between shadow-xs"
                >
                  <div className="aspect-[4/3] bg-white border-b border-slate-200 p-2">
                    <img
                      src={item.dataUrl}
                      alt={item.title}
                      className="w-full h-full object-contain rounded-xl"
                    />
                  </div>
                  <div className="p-4 space-y-3">
                    <div>
                      <p className="text-sm font-black text-slate-900 truncate">{item.title}</p>
                      <p className="text-[11px] font-bold text-slate-500">
                        Saved {new Date(item.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleReopenSavedDrawing(item)}
                        className="flex-1 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black cursor-pointer"
                      >
                        Open on Canvas
                      </button>
                      {!isAdminPreview && (
                        <button
                          type="button"
                          onClick={() => setPendingDeleteId(item.id)}
                          className="p-2 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 cursor-pointer"
                          aria-label="Delete saved artwork"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Clear Canvas Confirmation Modal */}
      {showClearConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 border-4 border-rose-200 shadow-2xl space-y-4 text-center">
            <span className="text-4xl block">🧹</span>
            <h4 className="text-lg font-display font-black text-slate-900">
              Clear Your Canvas?
            </h4>
            <p className="text-xs font-bold text-slate-600">
              This will reset your current painting back to a clean sheet.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowClearConfirmModal(false)}
                className="flex-1 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-black text-xs cursor-pointer"
              >
                Keep Drawing
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowClearConfirmModal(false);
                  resetCanvasToTemplateOrBlank(activeTemplate, artworkTitle);
                }}
                className="flex-1 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs cursor-pointer"
              >
                Yes, Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Saved Artwork Confirmation Modal */}
      {pendingDeleteId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 border-4 border-rose-200 shadow-2xl space-y-4 text-center">
            <span className="text-4xl block">🗑️</span>
            <h4 className="text-lg font-display font-black text-slate-900">
              Remove This Saved Artwork?
            </h4>
            <p className="text-xs font-bold text-slate-600">
              It will be removed from your {classDisplayName} Art Gallery.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPendingDeleteId(null)}
                className="flex-1 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-black text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteSaved(pendingDeleteId)}
                className="flex-1 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs cursor-pointer"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
