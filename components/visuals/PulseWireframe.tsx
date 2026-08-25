'use client';

import React, { useEffect, useRef } from 'react';

interface PulseWireframeProps {
  className?: string;
}

export function PulseWireframe({ className = 'absolute inset-0 w-full h-full' }: PulseWireframeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const syncSize = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth || 400;
      const h = canvas.clientHeight || 400;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
    };

    const resizeObserver = new ResizeObserver(syncSize);
    resizeObserver.observe(canvas);
    syncSize();

    // Golden ratio for icosahedron vertices
    const phi = (1 + Math.sqrt(5)) / 2;
    const baseVertices = [
      [-1,  phi, 0],
      [ 1,  phi, 0],
      [-1, -phi, 0],
      [ 1, -phi, 0],
      [0, -1,  phi],
      [0,  1,  phi],
      [0, -1, -phi],
      [0,  1, -phi],
      [ phi, 0, -1],
      [ phi, 0,  1],
      [-phi, 0, -1],
      [-phi, 0,  1],
    ].map(([x, y, z]) => {
      const len = Math.hypot(x, y, z);
      return [x / len, y / len, z / len];
    });

    // Triangulated faces of the icosahedron
    const faces = [
      [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
      [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
      [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
      [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
    ];

    // Extract unique edges
    const edgeSet = new Set<string>();
    const edges: [number, number][] = [];
    faces.forEach(([a, b, c]) => {
      [[a, b], [b, c], [c, a]].forEach(([p1, p2]) => {
        const key = p1 < p2 ? `${p1}-${p2}` : `${p2}-${p1}`;
        if (!edgeSet.has(key)) {
          edgeSet.add(key);
          edges.push([p1, p2]);
        }
      });
    });

    let rotX = 0.2;
    let rotY = 0.3;
    let targetRotX = 0.2;
    let targetRotY = 0.3;
    let isHovered = false;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        isHovered = true;
        const normX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const normY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        targetRotY += normX * 0.04;
        targetRotX -= normY * 0.04;
      } else {
        isHovered = false;
      }
    };

    window.addEventListener('mousemove', handleMouseMove);

    const render = (time: number) => {
      syncSize();
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // Smooth lerp towards target rotation
      rotY += (targetRotY - rotY) * 0.08 + (isHovered ? 0.008 : 0.004);
      rotX += (targetRotX - rotX) * 0.08 + 0.002;
      targetRotY += 0.003;

      const scalePulse = 1.0 + Math.sin(time * 0.002) * (isHovered ? 0.09 : 0.05);
      const baseRadius = Math.min(w, h) * (isHovered ? 0.35 : 0.32) * scalePulse;
      const fov = 400;

      // Transform & Project Vertices
      const projected = baseVertices.map(([vx, vy, vz]) => {
        // Rotate Y
        const cosY = Math.cos(rotY);
        const sinY = Math.sin(rotY);
        const x1 = vx * cosY - vz * sinY;
        const z1 = vx * sinY + vz * cosY;

        // Rotate X
        const cosX = Math.cos(rotX);
        const sinX = Math.sin(rotX);
        const y2 = vy * cosX - z1 * sinX;
        const z2 = vy * sinX + z1 * cosX;

        // Scale
        const worldX = x1 * baseRadius;
        const worldY = y2 * baseRadius;
        const worldZ = z2 * baseRadius + 350;

        // Perspective Projection
        const pScale = fov / (fov + worldZ);
        const screenX = w / 2 + worldX * pScale;
        const screenY = h / 2 + worldY * pScale;

        return { x: screenX, y: screenY, z: worldZ };
      });

      // Draw subtle face translucency
      faces.forEach(([iA, iB, iC]) => {
        const a = projected[iA];
        const b = projected[iB];
        const c = projected[iC];

        // Back-face culling / normal check
        const normalZ = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
        if (normalZ > 0) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.lineTo(c.x, c.y);
          ctx.closePath();
          ctx.fillStyle = isHovered ? 'rgba(0, 104, 95, 0.12)' : 'rgba(0, 104, 95, 0.06)';
          ctx.fill();
        }
      });

      // Draw wireframe edges
      edges.forEach(([i1, i2]) => {
        const p1 = projected[i1];
        const p2 = projected[i2];

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = isHovered ? 'rgba(13, 148, 136, 0.95)' : 'rgba(13, 148, 136, 0.7)';
        ctx.lineWidth = isHovered ? 1.8 : 1.5;
        ctx.stroke();
      });

      // Draw vertex nodes
      projected.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, isHovered ? 3.5 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = isHovered ? '#89f5e7' : '#6bd8cb';
        ctx.shadowColor = '#008378';
        ctx.shadowBlur = isHovered ? 6 : 2;
        ctx.fill();
      });

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <div className={className}>
      <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />
    </div>
  );
}

