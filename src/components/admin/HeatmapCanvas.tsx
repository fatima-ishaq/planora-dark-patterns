import React, { useRef, useEffect, useState } from 'react';
import { Layers, MousePointer, Flame, Compass } from 'lucide-react';

interface HeatmapEvent {
  x_pct: number;
  y_pct: number;
  event_type: string;
  t_ms?: number;
  target_testid?: string | null;
}

interface HeatmapCanvasProps {
  events: HeatmapEvent[];
  title?: string;
}

export const HeatmapCanvas: React.FC<HeatmapCanvasProps> = ({ events, title }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<'heatmap' | 'clicks' | 'path'>('heatmap');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set internal resolution matching display aspect ratio
    const width = canvas.width;
    const height = canvas.height;

    // Clear background
    ctx.clearRect(0, 0, width, height);

    // Draw prototype mock wireframe silhouette so heatmap has spatial context
    ctx.fillStyle = '#FAF8F5';
    ctx.fillRect(0, 0, width, height);

    // Subtle sidebar silhouette
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width * 0.22, height);
    ctx.strokeStyle = '#EBE7DF';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, width * 0.22, height);

    // Subtle topbar silhouette
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(width * 0.22, 0, width * 0.78, height * 0.08);
    ctx.strokeRect(width * 0.22, 0, width * 0.78, height * 0.08);

    if (events.length === 0) {
      ctx.fillStyle = '#8C867F';
      ctx.font = '12px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('No mouse coordinates recorded for this task', width / 2, height / 2);
      return;
    }

    if (mode === 'path') {
      // Draw mouse movement path line
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(139, 127, 217, 0.45)';
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      let first = true;
      events.forEach((pt) => {
        if (pt.x_pct <= 0 && pt.y_pct <= 0) return;
        const cx = (pt.x_pct / 100) * width;
        const cy = (pt.y_pct / 100) * height;
        if (first) {
          ctx.moveTo(cx, cy);
          first = false;
        } else {
          ctx.lineTo(cx, cy);
        }
      });
      ctx.stroke();

      // Draw start and end pins
      if (events.length > 0) {
        const start = events[0];
        const end = events[events.length - 1];
        // Start green
        ctx.fillStyle = '#10B981';
        ctx.beginPath();
        ctx.arc((start.x_pct / 100) * width, (start.y_pct / 100) * height, 6, 0, Math.PI * 2);
        ctx.fill();

        // End red
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc((end.x_pct / 100) * width, (end.y_pct / 100) * height, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (mode === 'clicks') {
      // Draw distinct click targets
      const clickEvents = events.filter(
        (e) => e.event_type === 'click' || e.event_type === 'button_click'
      );

      clickEvents.forEach((pt) => {
        const cx = (pt.x_pct / 100) * width;
        const cy = (pt.y_pct / 100) * height;

        // Outer glow
        ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
        ctx.beginPath();
        ctx.arc(cx, cy, 14, 0, Math.PI * 2);
        ctx.fill();

        // Inner solid dot
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc(cx, cy, 5, 0, Math.PI * 2);
        ctx.fill();

        // Label if target testid exists
        if (pt.target_testid) {
          ctx.fillStyle = '#1F2937';
          ctx.font = '10px sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(pt.target_testid, cx + 8, cy - 4);
        }
      });
    } else {
      // Heatmap mode (density rendering via radial gradients)
      events.forEach((pt) => {
        if (pt.x_pct <= 0 && pt.y_pct <= 0) return;
        const cx = (pt.x_pct / 100) * width;
        const cy = (pt.y_pct / 100) * height;
        const radius = pt.event_type === 'click' || pt.event_type === 'button_click' ? 30 : 20;

        const radGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        radGrad.addColorStop(0, 'rgba(139, 127, 217, 0.15)');
        radGrad.addColorStop(0.5, 'rgba(139, 127, 217, 0.06)');
        radGrad.addColorStop(1, 'rgba(139, 127, 217, 0)');

        ctx.fillStyle = radGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }, [events, mode]);

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#2D2A32]">
          {title || 'Spatial Interaction Visualization'} ({events.length} points)
        </span>

        {/* View Mode Segmented Controls */}
        <div className="flex items-center gap-1 bg-[#FAF8F5] p-1 rounded-lg border border-[#E5E1D8]">
          <button
            type="button"
            onClick={() => setMode('heatmap')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md flex items-center gap-1.5 transition-colors ${
              mode === 'heatmap'
                ? 'bg-white text-[#2D2A32] shadow-sm font-semibold'
                : 'text-[#6F6A62] hover:text-[#2D2A32]'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-[#8B7FD9]" />
            <span>Heatmap</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('clicks')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md flex items-center gap-1.5 transition-colors ${
              mode === 'clicks'
                ? 'bg-white text-[#2D2A32] shadow-sm font-semibold'
                : 'text-[#6F6A62] hover:text-[#2D2A32]'
            }`}
          >
            <MousePointer className="w-3.5 h-3.5 text-[#EF4444]" />
            <span>Click Points</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('path')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md flex items-center gap-1.5 transition-colors ${
              mode === 'path'
                ? 'bg-white text-[#2D2A32] shadow-sm font-semibold'
                : 'text-[#6F6A62] hover:text-[#2D2A32]'
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-[#3B82F6]" />
            <span>Path</span>
          </button>
        </div>
      </div>

      <div className="relative w-full aspect-[16/10] bg-[#FAF8F5] rounded-xl border border-[#E5E1D8] overflow-hidden shadow-inner flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={960}
          height={600}
          className="w-full h-full object-contain"
        />
      </div>
    </div>
  );
};
