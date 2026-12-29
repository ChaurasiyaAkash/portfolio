"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { InteractivePixelBackdrop } from "@/components/home/InteractivePixelBackdrop";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Square,
  X,
} from "lucide-react";
import type { ArchiveBookItem } from "@/lib/projects/archiveBooks";

const SCRAMBLE_CHARS =
  "ABCDEFGHIKLMNOPRSTUVWXYZabcdefghiklmnoprstuvxy";

function seededRandom(seed: number) {
  let s = (seed + 1) * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawCoverTexture(book: ArchiveBookItem): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 1152;
  const ctx = canvas.getContext("2d")!;

  // Base cloth
  ctx.fillStyle = book.clothColor;
  ctx.fillRect(0, 0, 768, 1152);

  // Subtle grain
  const rand = seededRandom(book.motifIndex + 11);
  ctx.fillStyle = "rgba(255,255,255,0.03)";
  for (let i = 0; i < 650; i++) {
    ctx.fillRect(rand() * 768, rand() * 1152, 2, 2);
  }

  // Unique editorial geometric artwork per motif
  const m = book.motifIndex % 6;
  ctx.save();
  if (m === 0) {
    // Layered ocean/wave paper-cut curves
    for (let layer = 0; layer < 4; layer++) {
      ctx.fillStyle = `rgba(255,255,255,${0.08 + layer * 0.05})`;
      ctx.beginPath();
      const baseY = 580 + layer * 115;
      ctx.moveTo(0, baseY);
      ctx.bezierCurveTo(240, baseY - 90, 520, baseY + 90, 768, baseY - 25);
      ctx.lineTo(768, 1152);
      ctx.lineTo(0, 1152);
      ctx.closePath();
      ctx.fill();
    }
  } else if (m === 1) {
    // Huge sun / orbital circles
    ctx.fillStyle = book.inkColor;
    ctx.globalAlpha = 0.22;
    ctx.beginPath();
    ctx.arc(384, 520, 210, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.45;
    ctx.strokeStyle = book.inkColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(384, 520, 290, 95, -0.35, 0, Math.PI * 2);
    ctx.stroke();
  } else if (m === 2) {
    // Blueprint grid & gears
    ctx.strokeStyle = book.inkColor;
    ctx.globalAlpha = 0.14;
    ctx.lineWidth = 2;
    for (let x = 48; x < 768; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 1152);
      ctx.stroke();
    }
    for (let y = 48; y < 1152; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(768, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.arc(430, 620, 150, 0, Math.PI * 2);
    ctx.stroke();
  } else if (m === 3) {
    // Topographic contours & red thread
    ctx.strokeStyle = book.inkColor;
    ctx.globalAlpha = 0.18;
    ctx.lineWidth = 2.5;
    for (let r = 80; r <= 340; r += 45) {
      ctx.beginPath();
      ctx.ellipse(390, 620, r, r * 0.65, 0.3, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(110, 790);
    ctx.bezierCurveTo(280, 560, 480, 740, 660, 430);
    ctx.stroke();
  } else if (m === 4) {
    // Halftone bloom
    ctx.fillStyle = book.inkColor;
    for (let a = 0; a < 12; a++) {
      const ang = (a / 12) * Math.PI * 2;
      ctx.globalAlpha = 0.18;
      ctx.beginPath();
      ctx.arc(
        384 + Math.cos(ang) * 145,
        590 + Math.sin(ang) * 145,
        85,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  } else {
    // Celestial symmetrical frame
    ctx.strokeStyle = book.inkColor;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 3;
    ctx.strokeRect(64, 64, 640, 1024);
    ctx.beginPath();
    ctx.arc(384, 590, 165, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Lettering on cover
  ctx.fillStyle = book.inkColor;
  ctx.globalAlpha = 0.85;
  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.fillText(`${book.code} · ${book.year}`, 72, 120);

  ctx.globalAlpha = 1;
  let fontSize = 68;
  ctx.font = `600 ${fontSize}px "Inter Tight", sans-serif`;
  let titleLines = wrapLines(ctx, book.title, 624);
  while (titleLines.length > 4 && fontSize > 38) {
    fontSize -= 4;
    ctx.font = `600 ${fontSize}px "Inter Tight", sans-serif`;
    titleLines = wrapLines(ctx, book.title, 624);
  }
  titleLines.forEach((ln, i) => {
    ctx.fillText(ln, 72, 240 + i * (fontSize + 10));
  });

  ctx.globalAlpha = 0.88;
  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.fillText(book.author.toUpperCase(), 72, 1040);
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText(`${book.kind.toUpperCase()} · ${book.statusLabel}`, 72, 1080);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function drawSpineTexture(book: ArchiveBookItem): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 160;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = book.clothColor;
  ctx.fillRect(0, 0, 160, 1024);

  // Subtle spine highlight & shadow
  ctx.fillStyle = "rgba(255,255,255,0.1)";
  ctx.fillRect(0, 0, 10, 1024);
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.fillRect(148, 0, 12, 1024);

  // Rotated title top-to-bottom
  ctx.save();
  ctx.translate(80, 64);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = book.inkColor;
  let size = 56;
  ctx.font = `600 ${size}px "Inter Tight", sans-serif`;
  while (ctx.measureText(book.title).width > 600 && size > 24) {
    size -= 2;
    ctx.font = `600 ${size}px "Inter Tight", sans-serif`;
  }
  ctx.textBaseline = "middle";
  ctx.fillText(book.title, 0, 0);

  ctx.globalAlpha = 0.85;
  ctx.font = '500 24px "JetBrains Mono", monospace';
  const authorLabel = book.author.toUpperCase().slice(0, 16);
  ctx.fillText(authorLabel, 635, 0);
  ctx.restore();

  // Foot bar & monogram
  ctx.fillStyle = book.inkColor;
  ctx.fillRect(58, 920, 44, 5);
  ctx.font = '600 22px "Inter Tight", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("AC™", 80, 962);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function drawBackCoverTexture(book: ArchiveBookItem): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 600;
  canvas.height = 900;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = book.clothColor;
  ctx.fillRect(0, 0, 600, 900);

  ctx.fillStyle = book.inkColor;
  ctx.font = '600 28px "Inter Tight", sans-serif';
  const capTag =
    book.tagline.charAt(0).toUpperCase() + book.tagline.slice(1) + ".";
  const quoteLines = wrapLines(ctx, `“${capTag}”`, 460);
  let y = 120;
  for (const ln of quoteLines) {
    ctx.fillText(ln, 70, y);
    y += 38;
  }

  y += 28;
  ctx.globalAlpha = 0.86;
  ctx.font = '400 22px "Inter Tight", sans-serif';
  for (const ln of wrapLines(ctx, book.shortDesc, 460)) {
    ctx.fillText(ln, 70, y);
    y += 32;
  }

  y += 24;
  for (const ln of wrapLines(ctx, book.longNote, 460)) {
    ctx.fillText(ln, 70, y);
    y += 32;
  }

  ctx.globalAlpha = 0.9;
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText(`AKASH CHAURASIA ARCHIVE · ${book.year}`, 70, 795);
  ctx.fillText(`${book.kind.toUpperCase()} · ${book.statusLabel}`, 70, 825);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function drawTitlePageTexture(book: ArchiveBookItem): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 600;
  canvas.height = 900;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#F4EEDF";
  ctx.fillRect(0, 0, 600, 900);

  // Soft brown gutter shadow on left
  const grad = ctx.createLinearGradient(0, 0, 90, 0);
  grad.addColorStop(0, "rgba(110, 82, 52, 0.25)");
  grad.addColorStop(1, "rgba(110, 82, 52, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 90, 900);

  ctx.fillStyle = "#1b1712";
  ctx.textAlign = "center";
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText(book.author.toUpperCase(), 310, 190);

  ctx.font = '600 48px "Inter Tight", sans-serif';
  let y = 300;
  for (const ln of wrapLines(ctx, book.title, 440)) {
    ctx.fillText(ln, 310, y);
    y += 58;
  }

  ctx.font = "italic 24px Georgia, serif";
  ctx.fillText(`(${book.kind})`, 310, y + 36);

  ctx.fillRect(290, y + 72, 40, 2);

  ctx.font = '500 17px "JetBrains Mono", monospace';
  ctx.fillText("AKASH CHAURASIA ARCHIVE", 310, 785);
  ctx.fillText(String(book.year), 310, 815);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function drawPageEdgesTexture(vertical: boolean): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#EFE7D6";
  ctx.fillRect(0, 0, 256, 256);

  const rand = seededRandom(vertical ? 7 : 19);
  for (let i = 0; i < 256; i += 2) {
    ctx.fillStyle = `rgba(140, 118, 92, ${0.08 + rand() * 0.16})`;
    if (vertical) ctx.fillRect(i, 0, 1, 256);
    else ctx.fillRect(0, i, 256, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface BookEntry {
  book: ArchiveBookItem;
  root: THREE.Group;
  hinge: THREE.Group;
  pickMeshes: THREE.Mesh[];
  dropVec: THREE.Vector3;
  tumbleEuler: THREE.Euler;
  hoverVal: number;
  textures: THREE.Texture[];
}

export function FolioProjectsArchive({
  books,
}: {
  books: ArchiveBookItem[];
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const detailSamplePlaceholderRef = useRef<HTMLDivElement>(null);
  const detailSpinPlaceholderRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  const initialIdx = Math.min(0, Math.max(books.length - 1, 0));

  const [activeIndex, setActiveIndex] = useState(initialIdx);
  const [scrambledTitle, setScrambledTitle] = useState(
    books[initialIdx]?.title ?? ""
  );
  const [shelfMode, setShelfMode] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [coverOpen, setCoverOpen] = useState(false);
  const [readerOpen, setReaderOpen] = useState(false);
  const [indexOpen, setIndexOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [scrollDepth, setScrollDepth] = useState(0);
  const [copiedBibtex, setCopiedBibtex] = useState(false);

  // 24s Sample Reader State
  const [samplePlaying, setSamplePlaying] = useState(false);
  const [sampleProgress, setSampleProgress] = useState(0);

  // Mutable animation state for 60fps Three.js loop
  const stateRef = useRef({
    targetPos: initialIdx,
    currentPos: initialIdx,
    shelfMode: false,
    layoutBlend: 0,
    detailOpen: false,
    detailBlend: 0,
    coverOpen: false,
    coverBlend: 0,
    detailYaw: -0.35,
    detailYawTarget: -0.35,
    detailVel: 0,
    hoveredIdx: -1,
    isDragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragMoved: 0,
    dragStartPos: 0,
    lastDragTime: 0,
    lastDragDeltaX: 0,
    scrollY: 0,
    winW: 1440,
    winH: 900,
    isSmall: false,
    u: 1,
    autoSpinAngle: 0,
  });

  useEffect(() => {
    stateRef.current.shelfMode = shelfMode;
  }, [shelfMode]);

  useEffect(() => {
    stateRef.current.detailOpen = detailOpen;
    if (!detailOpen) {
      setCoverOpen(false);
      setReaderOpen(false);
      setSamplePlaying(false);
      setSampleProgress(0);
      stateRef.current.coverOpen = false;
      stateRef.current.detailYawTarget = -0.35;
      stateRef.current.detailVel = 0;
    }
  }, [detailOpen]);

  useEffect(() => {
    stateRef.current.coverOpen = coverOpen;
    if (coverOpen) {
      // Snap book front-facing slightly turned so swinging cover looks crisp
      const twoPi = Math.PI * 2;
      const cur = stateRef.current.detailYawTarget;
      const nearestFront = Math.round(cur / twoPi) * twoPi + 0.35;
      stateRef.current.detailYawTarget = nearestFront;
      stateRef.current.detailVel = 0;
    }
  }, [coverOpen]);

  const activeBook = books[activeIndex] ?? books[0]!;

  // Scramble title on active book change
  useEffect(() => {
    const target = activeBook?.title ?? "";
    let frame = 0;
    let raf = 0;
    const step = () => {
      frame += 1.4;
      const fixed = Math.floor(frame);
      if (fixed >= target.length) {
        setScrambledTitle(target);
        return;
      }
      const next = target
        .split("")
        .map((ch, idx) => {
          if (idx < fixed || ch === " ") return ch;
          return SCRAMBLE_CHARS[
            Math.floor(Math.random() * SCRAMBLE_CHARS.length)
          ];
        })
        .join("");
      setScrambledTitle(next);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [activeBook?.title]);

  // 24-second sample playback timer
  useEffect(() => {
    if (!samplePlaying) return;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setSampleProgress((prev) => {
        const next = prev + dt / 24;
        if (next >= 1) {
          setSamplePlaying(false);
          return 1;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [samplePlaying]);

  const goToBook = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(books.length - 1, idx));
      stateRef.current.targetPos = clamped;
      setActiveIndex(clamped);
    },
    [books.length]
  );

  const openBookDetail = useCallback(() => {
    const nearest = Math.round(stateRef.current.targetPos);
    const clamped = Math.max(0, Math.min(books.length - 1, nearest));
    stateRef.current.targetPos = clamped;
    setActiveIndex(clamped);
    setDetailOpen(true);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [books.length]);

  const handleOpenCoverAndReader = useCallback(() => {
    setCoverOpen((prev) => {
      const next = !prev;
      setReaderOpen(next);
      return next;
    });
  }, []);

  // Keyboard controls
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (indexOpen) setIndexOpen(false);
        else if (guideOpen) setGuideOpen(false);
        else if (readerOpen) {
          setReaderOpen(false);
          setCoverOpen(false);
        } else if (detailOpen) setDetailOpen(false);
        return;
      }
      if (indexOpen || guideOpen) return;

      if (!detailOpen) {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          e.preventDefault();
          goToBook(Math.round(stateRef.current.targetPos) + 1);
        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          e.preventDefault();
          goToBook(Math.round(stateRef.current.targetPos) - 1);
        } else if (e.key === "Enter") {
          openBookDetail();
        } else if (e.key.toLowerCase() === "s") {
          setShelfMode((v) => !v);
        }
      } else {
        if (e.key === "ArrowRight") {
          stateRef.current.detailYawTarget += 0.5;
        } else if (e.key === "ArrowLeft") {
          stateRef.current.detailYawTarget -= 0.5;
        } else if (e.key.toLowerCase() === "o") {
          handleOpenCoverAndReader();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    detailOpen,
    indexOpen,
    guideOpen,
    readerOpen,
    goToBook,
    openBookDetail,
    handleOpenCoverAndReader,
  ]);

  // Body scroll lock in browse view; scroll tracking in detail view
  useEffect(() => {
    if (!detailOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    const onScroll = () => {
      stateRef.current.scrollY = window.scrollY;
      const vh = window.innerHeight || 900;
      setScrollDepth(window.scrollY / vh);
      if (window.scrollY > vh * 0.14 && stateRef.current.coverOpen) {
        setCoverOpen(false);
        setReaderOpen(false);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("scroll", onScroll);
    };
  }, [detailOpen]);

  // Main WebGL Three.js Scene Lifecycle
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || books.length === 0) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, 10);

    // Studio Lights
    scene.add(new THREE.AmbientLight(0xffffff, 0.65));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
    keyLight.position.set(-3, 5, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xbfd4ff, 1.5);
    rimLight.position.set(6, 2, -5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xffe9d0, 0.55);
    fillLight.position.set(5, -3, 6);
    scene.add(fillLight);

    const edgeVertTex = drawPageEdgesTexture(true);
    const edgeHorizTex = drawPageEdgesTexture(false);
    const edgeVertMat = new THREE.MeshStandardMaterial({
      map: edgeVertTex,
      roughness: 0.95,
    });
    const edgeHorizMat = new THREE.MeshStandardMaterial({
      map: edgeHorizTex,
      roughness: 0.95,
    });
    const endpaperMat = new THREE.MeshStandardMaterial({
      color: 0xe9e1cf,
      roughness: 0.95,
    });

    const entries: BookEntry[] = [];
    const pickables: THREE.Mesh[] = [];
    const rand = seededRandom(42);

    books.forEach((book, idx) => {
      const root = new THREE.Group();
      const d = book.thickness;
      const board = 0.014;
      const coverTex = drawCoverTexture(book);
      const spineTex = drawSpineTexture(book);
      const backTex = drawBackCoverTexture(book);
      const titleTex = drawTitlePageTexture(book);

      const clothMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(book.clothColor),
        roughness: 0.62,
        metalness: 0,
        clearcoat: 0.28,
        clearcoatRoughness: 0.5,
      });

      // Front cover inside hinge group at spine edge
      const hinge = new THREE.Group();
      hinge.position.set(-0.5, 0, d / 2 - board / 2);

      const frontGeo = new THREE.BoxGeometry(1, 1.5, board);
      const frontCoverMat = new THREE.MeshPhysicalMaterial({
        map: coverTex,
        roughness: 0.55,
        clearcoat: 0.25,
      });
      const frontMesh = new THREE.Mesh(frontGeo, [
        clothMat,
        clothMat,
        clothMat,
        clothMat,
        frontCoverMat,
        endpaperMat,
      ]);
      frontMesh.position.set(0.5, 0, 0);
      frontMesh.userData.bookIndex = idx;
      hinge.add(frontMesh);
      root.add(hinge);

      // Back cover
      const backGeo = new THREE.BoxGeometry(1, 1.5, board);
      const backMat = new THREE.MeshPhysicalMaterial({
        map: backTex,
        roughness: 0.6,
        clearcoat: 0.2,
      });
      const backMesh = new THREE.Mesh(backGeo, [
        clothMat,
        clothMat,
        clothMat,
        clothMat,
        endpaperMat,
        backMat,
      ]);
      backMesh.position.set(0, 0, -d / 2 + board / 2);
      backMesh.userData.bookIndex = idx;
      root.add(backMesh);

      // Spine
      const spineGeo = new THREE.BoxGeometry(board, 1.5, d);
      const spineMat = new THREE.MeshPhysicalMaterial({
        map: spineTex,
        roughness: 0.62,
        clearcoat: 0.22,
      });
      const spineMesh = new THREE.Mesh(spineGeo, [
        clothMat,
        spineMat,
        clothMat,
        clothMat,
        clothMat,
        clothMat,
      ]);
      spineMesh.position.set(-0.5 + board / 2, 0, 0);
      spineMesh.userData.bookIndex = idx;
      root.add(spineMesh);

      // Page block
      const pageGeo = new THREE.BoxGeometry(0.95, 1.44, Math.max(d - 0.032, 0.03));
      const titlePageMat = new THREE.MeshStandardMaterial({
        map: titleTex,
        roughness: 0.95,
      });
      const pageMesh = new THREE.Mesh(pageGeo, [
        edgeVertMat,
        endpaperMat,
        edgeHorizMat,
        edgeHorizMat,
        titlePageMat,
        endpaperMat,
      ]);
      pageMesh.position.set(-0.012, 0, 0);
      root.add(pageMesh);

      root.position.set(0, -6, 0);
      scene.add(root);

      const pMeshes = [frontMesh, backMesh, spineMesh];
      pickables.push(...pMeshes);

      entries.push({
        book,
        root,
        hinge,
        pickMeshes: pMeshes,
        dropVec: new THREE.Vector3(
          (rand() - 0.5) * 5,
          -7 - rand() * 5,
          (rand() - 0.5) * 4
        ),
        tumbleEuler: new THREE.Euler(
          (rand() - 0.5) * 3,
          (rand() - 0.5) * 3,
          (rand() - 0.5) * 3
        ),
        hoverVal: 0,
        textures: [coverTex, spineTex, backTex, titleTex],
      });
    });

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(rect.width, 320);
      const h = Math.max(rect.height, 320);
      stateRef.current.winW = w;
      stateRef.current.winH = h;
      const small = w <= 820 || h > w;
      stateRef.current.isSmall = small;
      stateRef.current.u = small
        ? Math.min(w / 430, 1.15)
        : Math.min(w / 1440, h / 900);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(w, h, false);
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    const raycaster = new THREE.Raycaster();
    const ptr = new THREE.Vector2();

    const pickAt = (clientX: number, clientY: number): number => {
      const rect = canvas.getBoundingClientRect();
      ptr.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ptr.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ptr, camera);
      const hits = raycaster.intersectObjects(pickables, false);
      const hit = hits[0];
      if (!hit) return -1;
      return (hit.object.userData.bookIndex as number | undefined) ?? -1;
    };

    let wheelTimeout: ReturnType<typeof setTimeout> | null = null;
    const onWheel = (e: WheelEvent) => {
      if (stateRef.current.detailOpen) return;
      e.preventDefault();
      const delta =
        Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      stateRef.current.targetPos = THREE.MathUtils.clamp(
        stateRef.current.targetPos + delta * 0.0032,
        -0.3,
        books.length - 0.3
      );
      const nearest = Math.max(
        0,
        Math.min(books.length - 1, Math.round(stateRef.current.targetPos))
      );
      setActiveIndex(nearest);

      if (wheelTimeout) clearTimeout(wheelTimeout);
      wheelTimeout = setTimeout(() => {
        stateRef.current.targetPos = nearest;
      }, 150);
    };

    const onPointerDown = (e: PointerEvent) => {
      stateRef.current.isDragging = true;
      stateRef.current.dragStartX = e.clientX;
      stateRef.current.dragStartY = e.clientY;
      stateRef.current.dragMoved = 0;
      stateRef.current.dragStartPos = stateRef.current.targetPos;
      stateRef.current.lastDragTime = performance.now();
      stateRef.current.lastDragDeltaX = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      const s = stateRef.current;
      if (!s.isDragging) {
        if (!s.detailOpen) {
          const hit = pickAt(e.clientX, e.clientY);
          s.hoveredIdx = hit;
          canvas.style.cursor = hit >= 0 ? "pointer" : "grab";
        } else {
          canvas.style.cursor = "grab";
        }
        return;
      }

      const dx = e.clientX - s.dragStartX;
      const dy = e.clientY - s.dragStartY;
      s.dragMoved = Math.max(s.dragMoved, Math.hypot(dx, dy));

      if (s.detailOpen) {
        const now = performance.now();
        const stepX = e.clientX - (s.dragStartX + s.lastDragDeltaX);
        const dt = Math.max((now - s.lastDragTime) / 1000, 0.008);
        const radDelta = (stepX / Math.max(s.winW, 320)) * 7;
        s.detailYawTarget += radDelta;
        s.detailVel = THREE.MathUtils.clamp(radDelta / dt, -9, 9);
        s.lastDragDeltaX = dx;
        s.lastDragTime = now;
      } else {
        const div = s.shelfMode ? s.winW * 0.16 : s.winW * 0.22;
        const dragContribution = s.shelfMode ? dx : dx + dy * 0.6;
        s.targetPos = THREE.MathUtils.clamp(
          s.dragStartPos - dragContribution / Math.max(div, 80),
          -0.3,
          books.length - 0.3
        );
        const nearest = Math.max(
          0,
          Math.min(books.length - 1, Math.round(s.targetPos))
        );
        setActiveIndex(nearest);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const s = stateRef.current;
      if (!s.isDragging) return;
      s.isDragging = false;

      if (!s.detailOpen) {
        if (s.dragMoved < 7) {
          const hit = pickAt(e.clientX, e.clientY);
          const nearest = Math.max(
            0,
            Math.min(books.length - 1, Math.round(s.targetPos))
          );
          if (hit >= 0) {
            if (hit === nearest) {
              openBookDetail();
            } else {
              goToBook(hit);
            }
          }
        } else {
          const nearest = Math.max(
            0,
            Math.min(books.length - 1, Math.round(s.targetPos))
          );
          s.targetPos = nearest;
          setActiveIndex(nearest);
        }
      }
    };

    canvas.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    // Reusable math objects
    const wavePos = new THREE.Vector3();
    const shelfPos = new THREE.Vector3();
    const targetPosVec = new THREE.Vector3();
    const waveQuat = new THREE.Quaternion();
    const shelfQuat = new THREE.Quaternion();
    const targetQuat = new THREE.Quaternion();
    const tumbleQuat = new THREE.Quaternion();
    const detailQuat = new THREE.Quaternion();
    const tmpEuler = new THREE.Euler(0, 0, 0, "YXZ");
    const cornerVec = new THREE.Vector3();

    let prevTime = performance.now();
    let rafId = 0;

    const animate = (now: number) => {
      const dt = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;
      const s = stateRef.current;

      s.currentPos = THREE.MathUtils.lerp(
        s.currentPos,
        s.targetPos,
        1 - Math.exp(-6.5 * dt)
      );
      s.layoutBlend = THREE.MathUtils.lerp(
        s.layoutBlend,
        s.shelfMode ? 1 : 0,
        1 - Math.exp(-4.2 * dt)
      );
      s.detailBlend = THREE.MathUtils.lerp(
        s.detailBlend,
        s.detailOpen ? 1 : 0,
        1 - Math.exp(-4.5 * dt)
      );
      s.coverBlend = THREE.MathUtils.lerp(
        s.coverBlend,
        s.coverOpen ? 1 : 0,
        1 - Math.exp(-5 * dt)
      );

      if (s.detailOpen && !s.isDragging) {
        s.detailYawTarget += s.detailVel * dt;
        s.detailVel *= Math.exp(-2.6 * dt);
      }
      s.detailYaw = THREE.MathUtils.lerp(
        s.detailYaw,
        s.detailYawTarget,
        1 - Math.exp(-12 * dt)
      );
      s.autoSpinAngle += 0.7 * dt;

      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(15));
      const pxPerUnit = s.winH / (2 * 10 * tanHalfFov);
      const activeWhole = Math.max(
        0,
        Math.min(books.length - 1, Math.round(s.currentPos))
      );

      // Compute detail scroll transition toward Sample & Details placeholders
      const vh = s.winH;
      const scrollRatio = THREE.MathUtils.clamp(s.scrollY / (vh * 0.8), 0, 1);
      const smoothScroll1 =
        scrollRatio * scrollRatio * (3 - 2 * scrollRatio);

      let spinRatio = 0;
      const spinRect = detailSpinPlaceholderRef.current?.getBoundingClientRect();
      if (spinRect && s.detailOpen) {
        const raw = THREE.MathUtils.clamp(
          (vh * 0.92 - spinRect.top) / (vh * 0.42),
          0,
          1
        );
        spinRatio = raw * raw * (3 - 2 * raw);
      }

      entries.forEach((entry, idx) => {
        const o = idx - s.currentPos;
        const a = Math.max(0, 1 - Math.abs(o));

        // Wave layout
        if (s.isSmall) {
          wavePos.set(
            o * 0.62 - 0.12 - 0.2 * a,
            -o * 0.3 + 0.52 + 0.08 * a,
            -o * 0.85 + 0.45 * a
          );
        } else {
          wavePos.set(
            o * 1.22 + 0.7 - 0.36 * a,
            -o * 0.58 + 0.62 + 0.1 * a,
            -o * 1.5 + 0.7 * a
          );
        }
        tmpEuler.set(-0.2 + 0.06 * a, -0.72 + 0.2 * a, -0.34 + 0.1 * a, "YXZ");
        waveQuat.setFromEuler(tmpEuler);

        // Shelf layout
        const gap = Math.sign(o) * Math.min(Math.abs(o), 1) * 0.42;
        if (s.isSmall) {
          shelfPos.set((o * 0.3 + gap) * 1.15, 0.35, 0.9 * a * 1.1 - 3);
        } else {
          shelfPos.set((o * 0.3 + gap) * 1.5, 0.1, 0.9 * a * 1.5 - 1);
        }
        tmpEuler.set(0, Math.PI / 2, 0, "YXZ");
        shelfQuat.setFromEuler(tmpEuler);

        targetPosVec.copy(wavePos).lerp(shelfPos, s.layoutBlend);
        targetQuat.copy(waveQuat).slerp(shelfQuat, s.layoutBlend);

        let targetScale = s.isSmall
          ? THREE.MathUtils.lerp(1.05, 0.9, s.layoutBlend)
          : THREE.MathUtils.lerp(1.42, 1.5, s.layoutBlend);

        // Hover elevation
        const isHovered = !s.detailOpen && s.hoveredIdx === idx;
        entry.hoverVal = THREE.MathUtils.lerp(
          entry.hoverVal,
          isHovered ? 1 : 0,
          1 - Math.exp(-10 * dt)
        );
        targetScale *= 1 + 0.04 * entry.hoverVal;
        targetPosVec.y += 0.06 * entry.hoverVal;

        // Detail view transition
        if (s.detailBlend > 0.001) {
          if (idx !== activeWhole) {
            targetPosVec.addScaledVector(entry.dropVec, s.detailBlend);
            tumbleQuat.setFromEuler(entry.tumbleEuler);
            targetQuat.slerp(tumbleQuat, 0.6 * s.detailBlend);
          } else {
            const centerH = s.isSmall ? 0.5 * vh : 0.6 * vh;
            let goalX = 0;
            let goalY = 0;
            let goalScale = centerH / (1.5 * pxPerUnit);

            const sampleRect =
              detailSamplePlaceholderRef.current?.getBoundingClientRect();
            const navOffset = container.getBoundingClientRect().top;

            if (sampleRect && smoothScroll1 > 0.001) {
              const sx =
                (sampleRect.left + sampleRect.width / 2 - s.winW / 2) /
                pxPerUnit;
              const sy =
                (s.winH / 2 -
                  (sampleRect.top - navOffset + sampleRect.height / 2)) /
                pxPerUnit;
              const sScale = sampleRect.height / (1.5 * pxPerUnit);
              goalX = THREE.MathUtils.lerp(0, sx, smoothScroll1);
              goalY = THREE.MathUtils.lerp(0, sy, smoothScroll1);
              goalScale = THREE.MathUtils.lerp(
                goalScale,
                sScale,
                smoothScroll1
              );
            }

            if (spinRect && spinRatio > 0.001) {
              const dx =
                (spinRect.left + spinRect.width / 2 - s.winW / 2) / pxPerUnit;
              const dy =
                (s.winH / 2 -
                  (spinRect.top - navOffset + spinRect.height / 2)) /
                pxPerUnit;
              const dScale = spinRect.height / (1.5 * pxPerUnit);
              goalX = THREE.MathUtils.lerp(goalX, dx, spinRatio);
              goalY = THREE.MathUtils.lerp(goalY, dy, spinRatio);
              goalScale = THREE.MathUtils.lerp(goalScale, dScale, spinRatio);
            }

            targetPosVec.lerp(new THREE.Vector3(goalX, goalY, 0), s.detailBlend);
            targetScale = THREE.MathUtils.lerp(
              targetScale,
              goalScale,
              s.detailBlend
            );

            const yaw =
              spinRatio > 0.1
                ? THREE.MathUtils.lerp(
                    s.detailYaw * (1 - smoothScroll1),
                    s.autoSpinAngle,
                    spinRatio
                  )
                : s.detailYaw * (1 - smoothScroll1);
            const pitch = THREE.MathUtils.lerp(
              0.06 * (1 - smoothScroll1),
              -0.25,
              spinRatio
            );
            tmpEuler.set(pitch, yaw, 0, "YXZ");
            detailQuat.setFromEuler(tmpEuler);
            targetQuat.slerp(detailQuat, s.detailBlend);
          }
        }

        const kBook = 1 - Math.exp(-7.5 * dt);
        entry.root.position.lerp(targetPosVec, kBook);
        entry.root.quaternion.slerp(targetQuat, kBook);
        const curS = entry.root.scale.x;
        const nextS = THREE.MathUtils.lerp(curS, targetScale, kBook);
        entry.root.scale.setScalar(nextS);

        // Cover hinge open/close
        if (idx === activeWhole) {
          const cb = s.coverBlend;
          const smoothCb = cb * cb * (3 - 2 * cb);
          entry.hinge.rotation.y = -2.55 * smoothCb;
        } else {
          entry.hinge.rotation.y = THREE.MathUtils.lerp(
            entry.hinge.rotation.y,
            0,
            0.15
          );
        }
      });

      // Project active book's upper-right corner for floating handwritten label
      const activeEntry = entries[activeWhole];
      const lbl = labelRef.current;
      if (activeEntry && lbl) {
        const d = activeEntry.book.thickness;
        const topCorners = [
          new THREE.Vector3(-0.5, 0.75, d / 2),
          new THREE.Vector3(0.5, 0.75, d / 2),
          new THREE.Vector3(-0.5, 0.75, -d / 2),
          new THREE.Vector3(0.5, 0.75, -d / 2),
        ];
        let bestScore = -Infinity;
        let bestX = 0;
        let bestY = 0;
        activeEntry.root.updateMatrixWorld();
        for (const c of topCorners) {
          cornerVec.copy(c).applyMatrix4(activeEntry.root.matrixWorld).project(camera);
          const sx = (cornerVec.x * 0.5 + 0.5) * s.winW;
          const sy = (-cornerVec.y * 0.5 + 0.5) * s.winH;
          const score = sx - 0.4 * sy;
          if (score > bestScore) {
            bestScore = score;
            bestX = sx;
            bestY = sy;
          }
        }
        const clampedX = Math.min(bestX + 10, s.winW - 220);
        const clampedY = Math.max(bestY - 14, 54);
        lbl.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0)`;

        const settled =
          Math.abs(s.currentPos - activeWhole) < 0.3 &&
          !s.isDragging &&
          s.scrollY <= vh * 0.12;
        lbl.style.opacity = settled ? "1" : "0";
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      if (wheelTimeout) clearTimeout(wheelTimeout);
      ro.disconnect();
      canvas.removeEventListener("wheel", onWheel);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      edgeVertTex.dispose();
      edgeHorizTex.dispose();
      edgeVertMat.dispose();
      edgeHorizMat.dispose();
      endpaperMat.dispose();
      entries.forEach((e) => e.textures.forEach((t) => t.dispose()));
      renderer.dispose();
    };
  }, [books, goToBook, openBookDetail]);

  // Seeded 96-bar waveform for active book
  const waveBars = useMemo(() => {
    const rand = seededRandom(activeIndex + 3);
    return Array.from({ length: 96 }, () => 18 + Math.floor(rand() * 82));
  }, [activeIndex]);

  const sampleWords = useMemo(
    () => activeBook.sampleText.split(" "),
    [activeBook.sampleText]
  );

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const handleShuffle = () => {
    if (books.length < 2) return;
    let next = activeIndex;
    while (next === activeIndex) {
      next = Math.floor(Math.random() * books.length);
    }
    if (detailOpen) {
      setDetailOpen(false);
      setTimeout(() => goToBook(next), 350);
    } else {
      goToBook(next);
    }
  };

  const copyBibtex = async () => {
    if (!activeBook.bibtex) return;
    try {
      await navigator.clipboard.writeText(activeBook.bibtex);
      setCopiedBibtex(true);
      setTimeout(() => setCopiedBibtex(false), 2000);
    } catch {
      // Ignore
    }
  };

  const formatSec = (s: number) => {
    const sec = Math.round(s * 24);
    return `0:${String(sec).padStart(2, "0")}`;
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] w-full overflow-x-hidden bg-black text-white select-none">
      {/* Fixed Full-Viewport 3D WebGL Stage + Interactive Pixel Backdrop */}
      <div
        ref={containerRef}
        className="fixed inset-x-0 top-16 bottom-0 z-0 overflow-hidden bg-black"
      >
        <InteractivePixelBackdrop atmosphere="night" chapter="work" />
        <canvas
          ref={canvasRef}
          aria-label="Interactive 3D project and paper book archive. Scroll, drag, or use arrow keys to browse; click the active book to inspect or open."
          className="relative z-10 h-full w-full touch-none outline-none"
        />
      </div>

      {/* Floating Handwritten Label Following Active Book */}
      <div
        ref={labelRef}
        className="pointer-events-none fixed left-0 top-16 z-20 transition-opacity duration-300"
        style={{ opacity: 0 }}
      >
        <div className="relative -translate-y-full pl-3">
          <span className="absolute -left-1 bottom-0 h-2.5 w-2.5 rounded-full bg-white ring-4 ring-white/25" />
          <div className="inline-block bg-white px-2.5 py-1 font-[family-name:var(--font-caveat)] text-lg font-bold leading-none text-black shadow-lg sm:text-xl">
            {detailOpen ? "Drag to rotate 360°" : activeBook.tagline}
          </div>
          <div className="mt-1">
            {detailOpen ? (
              <button
                type="button"
                onClick={handleOpenCoverAndReader}
                className="pointer-events-auto border border-white bg-black px-2.5 py-1 font-mono text-[10px] font-medium tracking-wider text-white transition-colors hover:bg-white hover:text-black focus:outline-none focus:ring-2 focus:ring-[#FFD21F]"
              >
                {coverOpen ? "CLOSE THE COVER" : "OPEN THE COVER (85% VIEW)"}
              </button>
            ) : (
              <span className="inline-block border border-white bg-black px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-white">
                {activeBook.kind} · {activeBook.statusLabel}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Top Archive Bar (Always Visible Above Stage) */}
      <div className="pointer-events-none fixed inset-x-0 top-16 z-20 flex items-center justify-between px-4 py-3 sm:px-6">
        <div className="pointer-events-auto flex items-center gap-4 text-xs sm:gap-5">
          <span className="font-[family-name:var(--font-tight)] text-sm font-semibold tracking-tight text-white">
            AC ARCHIVE™
          </span>
          <button
            type="button"
            onClick={() => setIndexOpen(true)}
            className="text-[#8b8b8b] transition-colors hover:text-white"
          >
            Index ({books.length})
          </button>
          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            className="hidden text-[#8b8b8b] transition-colors hover:text-white sm:inline"
          >
            Guide
          </button>
          <span className="hidden items-center gap-1.5 rounded-full bg-[#FFD21F] px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-black sm:inline-flex">
            PROJECTS &amp; PAPERS
          </span>
        </div>

        {/* Fullscreen Button (Browse only) */}
        {!detailOpen && (
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label="Toggle fullscreen"
            className="pointer-events-auto hidden h-7 w-7 items-center justify-center rounded border border-white/15 text-[#8b8b8b] transition-colors hover:border-[#777] hover:text-white sm:flex"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
        )}

        {/* Right Controls: Wave/Shelf Toggle + Shuffle */}
        <div className="pointer-events-auto flex items-center gap-2">
          {!detailOpen && (
            <div className="flex rounded-lg bg-[#161616] p-0.5 text-xs">
              <button
                type="button"
                aria-pressed={!shelfMode}
                onClick={() => setShelfMode(false)}
                className={`rounded-md px-3 py-1 transition-colors ${
                  !shelfMode
                    ? "bg-[#3a3a3a] font-medium text-white"
                    : "text-[#8b8b8b] hover:text-white"
                }`}
              >
                Wave
              </button>
              <button
                type="button"
                aria-pressed={shelfMode}
                onClick={() => setShelfMode(true)}
                className={`rounded-md px-3 py-1 transition-colors ${
                  shelfMode
                    ? "bg-[#3a3a3a] font-medium text-white"
                    : "text-[#8b8b8b] hover:text-white"
                }`}
              >
                Shelf
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleShuffle}
            aria-label="Jump to random book"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#161616] text-[#8b8b8b] transition-transform duration-500 hover:rotate-180 hover:text-white"
          >
            <Shuffle className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Browse View Bottom HUD */}
      {!detailOpen && (
        <>
          {/* Ruler (Desktop Wave tilted / Shelf vertical) */}
          {!shelfMode ? (
            <div
              className="pointer-events-none fixed left-5 top-[68%] z-10 hidden origin-left rotate-[2.6deg] overflow-hidden md:block"
              style={{ maxWidth: "calc(100vw - 40px)" }}
            >
              <div className="flex items-end border-b border-dotted border-[#4a4a4a] pb-1 font-mono text-[10px]">
                {books.map((b, i) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => goToBook(i)}
                    className={`pointer-events-auto flex w-14 shrink-0 flex-col items-center ${
                      i === activeIndex
                        ? "font-semibold text-white"
                        : "text-[#777] hover:text-white"
                    }`}
                  >
                    <span
                      className={`mb-1 h-1 w-1 rounded-full ${
                        i === activeIndex ? "bg-white" : "bg-transparent"
                      }`}
                    />
                    <span>{b.code.replace("PRJ-", "P").replace("PUB-", "R")}</span>
                    <span className="mt-1 h-2 w-[1px] bg-[#4a4a4a]" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="pointer-events-none fixed right-4 top-28 bottom-28 z-10 hidden flex-col justify-between font-mono text-[10px] md:flex">
              {books.map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => goToBook(i)}
                  className={`pointer-events-auto flex items-center justify-end gap-2 ${
                    i === activeIndex
                      ? "font-semibold text-white"
                      : "text-[#777] hover:text-white"
                  }`}
                >
                  <span
                    className={`h-1 w-1 rounded-full ${
                      i === activeIndex ? "bg-white" : "bg-transparent"
                    }`}
                  />
                  <span>{b.code}</span>
                  <span className="h-[1px] w-2 bg-[#4a4a4a]" />
                </button>
              ))}
            </div>
          )}

          {/* Bottom Left Meta + Scrambled Title */}
          <div className="pointer-events-none fixed bottom-4 left-4 right-28 z-10 sm:bottom-5 sm:left-6">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-[#8b8b8b]">
              <span className="font-medium text-white">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(books.length).padStart(2, "0")}
              </span>
              <span>{activeBook.author}</span>
              <span>{activeBook.code}</span>
              <span>{activeBook.statusLabel}</span>
            </div>

            <div className="mt-1.5 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <h1 className="max-w-[90vw] truncate font-[family-name:var(--font-tight)] text-3xl font-semibold leading-none tracking-[-0.04em] text-white sm:text-5xl lg:max-w-[56vw] lg:text-6xl">
                {scrambledTitle}
              </h1>

              <p className="hidden max-w-xs text-xs leading-snug text-[#8b8b8b] lg:block">
                {activeBook.shortDesc}
              </p>
            </div>

            <div className="pointer-events-auto mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={openBookDetail}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD21F] px-3.5 py-1.5 font-mono text-[11px] font-semibold text-black transition-transform hover:-translate-y-0.5"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Pick Up &amp; Open Book</span>
              </button>
            </div>
          </div>

          {/* Bottom Right Arrow Buttons */}
          <div className="fixed bottom-4 right-4 z-10 flex gap-1.5 sm:bottom-5 sm:right-6">
            <button
              type="button"
              onClick={() => goToBook(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Previous book"
              className="flex h-10 w-10 items-center justify-center rounded-md bg-[#1c1c1c] text-[#aaa] transition-colors hover:bg-white hover:text-black disabled:opacity-30"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => goToBook(activeIndex + 1)}
              disabled={activeIndex === books.length - 1}
              aria-label="Next book"
              className="flex h-10 w-10 items-center justify-center rounded-md bg-[#1c1c1c] text-[#aaa] transition-colors hover:bg-white hover:text-black disabled:opacity-30"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </>
      )}

      {/* Detail View Scrollable Sections */}
      {detailOpen && (
        <div className="relative z-10">
          {/* Section 1: Full-Height 360° Inspection Stage */}
          <section className="pointer-events-none h-[calc(100vh-4rem)]" />

          {/* Section 2: Reading Sample Player */}
          <section className="mx-auto flex min-h-screen max-w-4xl flex-col items-center px-4 pt-28 pb-20 text-center">
            <div
              ref={detailSamplePlaceholderRef}
              className="h-[230px] w-[180px] sm:h-[250px] sm:w-[200px]"
            />

            <h2 className="mt-6 font-[family-name:var(--font-tight)] text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {activeBook.title}
            </h2>
            <p className="mt-2 font-mono text-xs text-[#8b8b8b]">
              {activeBook.author} · {activeBook.year} · Summary Readout
            </p>

            {/* 96-bar Waveform */}
            <div className="mt-8 w-full max-w-[520px]">
              <div
                className="flex h-9 cursor-pointer items-center gap-[2px]"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const ratio = THREE.MathUtils.clamp(
                    (e.clientX - rect.left) / rect.width,
                    0,
                    1
                  );
                  setSampleProgress(ratio);
                }}
                role="slider"
                aria-label="Sample progress"
                aria-valuenow={Math.round(sampleProgress * 100)}
                aria-valuemin={0}
                aria-valuemax={100}
                tabIndex={0}
              >
                {waveBars.map((h, i) => {
                  const barRatio = i / waveBars.length;
                  const played = barRatio <= sampleProgress;
                  return (
                    <span
                      key={i}
                      style={{ height: `${h}%` }}
                      className={`flex-1 rounded-full transition-colors ${
                        played ? "bg-white" : "bg-[#3a3a3a]"
                      }`}
                    />
                  );
                })}
              </div>
              <div className="mt-1.5 flex justify-between font-mono text-[10.5px] text-[#8b8b8b]">
                <span>{formatSec(sampleProgress)}</span>
                <span>0:24</span>
              </div>
            </div>

            {/* Player Controls */}
            <div className="mt-5 flex items-center gap-2.5">
              <button
                type="button"
                aria-label="Restart sample"
                onClick={() => {
                  setSampleProgress(0);
                  setSamplePlaying(true);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1c1c1c] text-white transition-colors hover:bg-white hover:text-black"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label={samplePlaying ? "Pause sample" : "Play sample"}
                onClick={() => setSamplePlaying((p) => !p)}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-[#2a2a2a] text-white transition-colors hover:bg-white hover:text-black"
              >
                {samplePlaying ? (
                  <Pause className="h-5 w-5" />
                ) : (
                  <Play className="h-5 w-5" />
                )}
              </button>
              <button
                type="button"
                aria-label="Stop sample"
                onClick={() => {
                  setSamplePlaying(false);
                  setSampleProgress(0);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1c1c1c] text-white transition-colors hover:bg-white hover:text-black"
              >
                <Square className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Word-by-word highlighted sample passage */}
            <p className="mt-8 min-h-[7em] max-w-[640px] text-balance text-lg leading-[1.35] tracking-[-0.015em] sm:text-2xl">
              {sampleWords.map((word, idx) => {
                const wordFrac = idx / Math.max(sampleWords.length - 1, 1);
                const lit = wordFrac <= sampleProgress && sampleProgress > 0;
                return (
                  <span
                    key={`${word}-${idx}`}
                    className={`transition-colors duration-300 ${
                      lit ? "text-white" : "text-[#3d3d3d]"
                    }`}
                  >
                    {word}{" "}
                  </span>
                );
              })}
            </p>
          </section>

          {/* Section 3: Technical Details Table + Auto-Spinning Book */}
          <section className="mx-auto min-h-[75vh] max-w-6xl border-t border-white/15 px-4 pt-12 pb-20 sm:px-6">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <p className="max-w-md text-xl leading-snug tracking-tight text-white sm:text-2xl lg:col-span-5">
                {activeBook.shortDesc}
              </p>

              <dl className="divide-y divide-white/15 border-y border-white/15 text-sm lg:col-span-4">
                <div className="flex justify-between py-3">
                  <dt className="font-mono text-[11px] text-[#8b8b8b]">AUTHOR</dt>
                  <dd className="font-semibold text-white">{activeBook.author}</dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="font-mono text-[11px] text-[#8b8b8b]">YEAR</dt>
                  <dd className="font-semibold text-white">{activeBook.year}</dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="font-mono text-[11px] text-[#8b8b8b]">TYPE</dt>
                  <dd className="font-semibold text-white">{activeBook.kind}</dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="font-mono text-[11px] text-[#8b8b8b]">STATUS</dt>
                  <dd className="font-semibold text-[#FFD21F]">
                    {activeBook.statusLabel}
                  </dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="font-mono text-[11px] text-[#8b8b8b]">CATALOGUE</dt>
                  <dd className="font-mono text-xs font-semibold text-white">
                    {activeBook.code}
                  </dd>
                </div>
              </dl>

              <div className="flex justify-center lg:col-span-3">
                <div
                  ref={detailSpinPlaceholderRef}
                  className="h-[230px] w-[180px] sm:h-[250px] sm:w-[210px]"
                />
              </div>
            </div>
          </section>

          {/* Section 4: Giant Title + Kind + Outcome + 3 Big Metrics */}
          <section className="mx-auto max-w-6xl px-4 pt-8 pb-28 sm:px-6">
            <h2 className="truncate font-[family-name:var(--font-tight)] text-5xl font-semibold leading-none tracking-[-0.055em] text-white sm:text-7xl lg:text-[7.5rem]">
              {activeBook.title}
            </h2>

            <div className="mt-16 grid items-end gap-8 md:grid-cols-2">
              <p className="text-3xl font-normal tracking-tight text-[#8b8b8b] sm:text-5xl">
                ({activeBook.kind})
              </p>
              <p className="text-base leading-relaxed text-white sm:text-right sm:text-xl">
                {activeBook.longNote}
              </p>
            </div>

            <div className="mt-14 grid gap-6 sm:grid-cols-3">
              {activeBook.metrics.map((m) => (
                <div key={m.label} className="border-t border-white/15 pt-4">
                  <p className="font-mono text-[11px] text-[#8b8b8b]">{m.label}</p>
                  <p className="mt-2 font-[family-name:var(--font-tight)] text-4xl font-medium tracking-tight text-white sm:text-6xl">
                    {m.value}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Detail Floating Bottom Controls */}
          <button
            type="button"
            onClick={() => setDetailOpen(false)}
            className="fixed bottom-5 left-5 z-20 rounded-full bg-[#1c1c1c] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white hover:text-black"
          >
            ← Back to Archive
          </button>

          {scrollDepth < 0.1 && (
            <span className="pointer-events-none fixed bottom-6 left-1/2 z-20 -translate-x-1/2 font-mono text-[10px] tracking-[0.14em] text-[#8b8b8b]">
              SCROLL FOR MORE ↓
            </span>
          )}
        </div>
      )}

      {/* 85% Viewport Readable Open-Book Spread Modal (Opens on Book Cover Open) */}
      {readerOpen && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Open book reader for ${activeBook.title}`}
        >
          <div className="relative flex h-[86vh] w-[90vw] max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#d6cbb7] bg-[#F4EEDF] text-[#1b1712] shadow-2xl">
            {/* Book Top Ribbon */}
            <div className="flex items-center justify-between border-b border-[#dfd5c3] bg-[#ece4d3] px-5 py-3">
              <div className="flex items-center gap-3 font-mono text-xs text-[#5c4f41]">
                <span className="font-bold text-[#1b1712]">{activeBook.code}</span>
                <span>·</span>
                <span>{activeBook.kind}</span>
                <span>·</span>
                <span className="rounded bg-[#1b1712] px-2 py-0.5 text-[10px] text-[#FFD21F]">
                  {activeBook.statusLabel}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setReaderOpen(false);
                  setCoverOpen(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#1b1712]/20 bg-white/80 px-3 py-1 font-mono text-xs font-semibold text-[#1b1712] hover:bg-[#1b1712] hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
                <span>Close Book</span>
              </button>
            </div>

            {/* Two-Page Open Book Spread (80–90% Window Readability) */}
            <div className="grid flex-1 divide-y divide-[#dfd5c3] overflow-y-auto md:grid-cols-2 md:divide-x md:divide-y-0">
              {/* Left Page: Title, Problem / Abstract, Tags & Links */}
              <div className="flex flex-col justify-between space-y-6 p-6 sm:p-10">
                <div className="space-y-4">
                  <p className="font-mono text-xs uppercase tracking-widest text-[#6b5c4c]">
                    {activeBook.author} · {activeBook.year}
                  </p>
                  <h2 className="font-editorial text-3xl font-bold leading-tight text-[#1b1712] sm:text-4xl">
                    {activeBook.title}
                  </h2>
                  <p className="font-[family-name:var(--font-caveat)] text-2xl font-bold text-[#7c2d12]">
                    &ldquo;{activeBook.tagline}&rdquo;
                  </p>

                  <div className="pt-2">
                    <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#6b5c4c]">
                      Problem &amp; Core Focus
                    </h3>
                    <p className="mt-2 text-base leading-relaxed text-[#2b241c]">
                      {activeBook.shortDesc}
                    </p>
                  </div>
                </div>

                <div className="space-y-4 border-t border-[#dfd5c3] pt-5">
                  <div className="flex flex-wrap gap-2">
                    {activeBook.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-md border border-[#cfc3ad] bg-white/70 px-2.5 py-1 font-mono text-xs text-[#3f352a]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  {activeBook.links.length > 0 && (
                    <div className="flex flex-wrap gap-2.5">
                      {activeBook.links.map((lnk) => (
                        <a
                          key={lnk.label}
                          href={lnk.url}
                          target={lnk.url.startsWith("http") ? "_blank" : undefined}
                          rel={
                            lnk.url.startsWith("http")
                              ? "noopener noreferrer"
                              : undefined
                          }
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#1b1712] px-4 py-2 font-mono text-xs font-semibold text-white hover:bg-[#3a3126]"
                        >
                          {lnk.label} ↗
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Right Page: Outcome, Impact, BibTeX & Full Context */}
              <div className="flex flex-col justify-between space-y-6 bg-[#efe7d6]/60 p-6 sm:p-10">
                <div className="space-y-5">
                  <div>
                    <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#6b5c4c]">
                      Outcome, Methodology &amp; Impact
                    </h3>
                    <p className="mt-2 text-base leading-relaxed text-[#1b1712]">
                      {activeBook.longNote}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-3 border-y border-[#dfd5c3] py-4">
                    {activeBook.metrics.map((m) => (
                      <div key={m.label}>
                        <p className="font-mono text-[10px] text-[#6b5c4c]">
                          {m.label}
                        </p>
                        <p className="mt-1 font-editorial text-xl font-bold text-[#1b1712]">
                          {m.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  {activeBook.bibtex && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#6b5c4c]">
                          BibTeX Citation
                        </h3>
                        <button
                          type="button"
                          onClick={copyBibtex}
                          className="inline-flex items-center gap-1 rounded border border-[#cfc3ad] bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-[#1b1712] hover:bg-[#1b1712] hover:text-white"
                        >
                          {copiedBibtex ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-700" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" /> Copy
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="overflow-x-auto rounded-lg border border-[#dfd5c3] bg-white/80 p-3 font-mono text-xs text-[#1b1712]">
                        {activeBook.bibtex}
                      </pre>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#dfd5c3] pt-4">
                  <span className="font-mono text-xs text-[#6b5c4c]">
                    Book {activeIndex + 1} of {books.length}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setReaderOpen(false);
                        setCoverOpen(false);
                      }}
                      className="rounded-full border border-[#1b1712] px-4 py-1.5 font-mono text-xs font-semibold text-[#1b1712] hover:bg-[#1b1712] hover:text-white"
                    >
                      Inspect 3D Spine &amp; Scroll Details
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Index Overlay */}
      {indexOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setIndexOpen(false)}
        >
          <div
            className="max-h-[84vh] w-full max-w-3xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="font-mono text-xs text-[#8b8b8b]">
                ARCHIVE INDEX ({books.length})
              </span>
              <button
                type="button"
                onClick={() => setIndexOpen(false)}
                className="font-mono text-xs text-[#8b8b8b] hover:text-white"
              >
                CLOSE ×
              </button>
            </div>
            <div className="divide-y divide-white/15 border-y border-white/15">
              {books.map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setIndexOpen(false);
                    if (detailOpen) {
                      setDetailOpen(false);
                      setTimeout(() => goToBook(i), 350);
                    } else {
                      goToBook(i);
                    }
                  }}
                  className="grid w-full grid-cols-[44px_1fr_auto] items-center gap-4 py-3.5 text-left text-[#777] transition-all hover:translate-x-3.5 hover:text-white sm:grid-cols-[50px_1fr_160px_60px]"
                >
                  <span className="font-mono text-xs">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-[family-name:var(--font-tight)] text-lg font-semibold tracking-tight sm:text-2xl">
                    {b.title}
                  </span>
                  <span className="hidden font-mono text-xs sm:block">
                    {b.kind}
                  </span>
                  <span className="text-right font-mono text-xs">{b.year}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Guide Overlay */}
      {guideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-6 backdrop-blur-sm"
          onClick={() => setGuideOpen(false)}
        >
          <button
            type="button"
            onClick={() => setGuideOpen(false)}
            className="fixed right-6 top-6 font-mono text-xs text-[#8b8b8b] hover:text-white"
          >
            CLOSE ×
          </button>
          <div
            className="max-w-lg space-y-4 text-center text-base font-medium leading-relaxed text-white sm:text-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <p>
              Every volume in this 3D archive represents one of Akash
              Chaurasiya&apos;s software projects or research manuscripts.
            </p>
            <p className="text-sm text-[#8b8b8b]">
              Scroll, drag, or use arrow keys to travel the row. Toggle Wave and
              Shelf views at top right. Click any active book to pull it out,
              drag 360°, and open its cover for the full 85%-window reader.
            </p>
            <div className="pt-2">
              <Link
                href="/publications"
                className="font-mono text-xs text-[#FFD21F] hover:underline"
              >
                Also view standard Publications list →
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
