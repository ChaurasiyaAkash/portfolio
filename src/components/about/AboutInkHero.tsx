"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, MapPin } from "lucide-react";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { isWebGLAvailable } from "@/lib/three/webgl";

const FRAME_W = 1440;
const FRAME_H = 968;
const TRAIL_RADIUS = 64;
const MAX_POINTS = 1400;
const GROW_SEC = 0.35;
const LIFE_SEC = 4.0;
const FADE_SEC = 0.6;

interface TrailPoint {
  x: number;
  y: number;
  t: number;
  w: number;
}

interface LayoutState {
  s: number;
  ox: number;
  oy: number;
  vw: number;
  vh: number;
  tl: number;
  portrait: boolean;
  blob: [[number, number, number], [number, number, number], [number, number, number]];
}

function buildExtrudedShadow(inkHex: string): string {
  const shadows: string[] = [];
  for (let i = 1; i <= 22; i++) {
    const x1 = (-0.0028 * i).toFixed(4);
    const y1 = (0.0088 * i).toFixed(4);
    const x2 = (-0.0028 * i - 0.03).toFixed(4);
    const x3 = (-0.0028 * i + 0.03).toFixed(4);
    const y3 = (0.0088 * i + 0.01).toFixed(4);
    shadows.push(
      `${x1}em ${y1}em 0 ${inkHex}`,
      `${x2}em ${y1}em 0 ${inkHex}`,
      `${x3}em ${y3}em 0 ${inkHex}`
    );
  }
  return shadows.join(",");
}

function trailWeight(p: TrailPoint, now: number): number {
  const a = (now - p.t) / 1000;
  if (a < GROW_SEC) {
    const k = Math.max(0, a / GROW_SEC);
    return 1 - (1 - k) * (1 - k) * (1 - k);
  }
  if (a < LIFE_SEC) return 1;
  const k = (a - LIFE_SEC) / FADE_SEC;
  if (k >= 1) return 0;
  return 1 - k * k * (3 - 2 * k);
}

/**
 * Generates the 3-channel (R: top-left, G: bottom-left, B: bottom-right)
 * Gaussian-blurred corner metaball mask matching the 1440x968 frame geometry.
 */
function buildCornerBlobTexture(w = 256, h = 170): Uint8Array {
  const data = new Uint8Array(w * h * 4);

  const lobe = (
    u: number,
    v: number,
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    ang = 0
  ) => {
    const dx = u - cx;
    const dy = v - cy;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const tx = (dx * ca + dy * sa) / rx;
    const ty = (-dx * sa + dy * ca) / ry;
    return Math.exp(-(tx * tx + ty * ty) * 1.15);
  };

  const smoothEdge = (val: number, thresh: number, width: number) => {
    const t = Math.max(0, Math.min(1, (val - (thresh - width)) / (2 * width)));
    return t * t * (3 - 2 * t);
  };

  for (let y = 0; y < h; y++) {
    const v = y / (h - 1);
    for (let x = 0; x < w; x++) {
      const u = x / (w - 1);

      // R: Top-left organic corner ink blob (reaches behind logo & upper left)
      const tlField =
        lobe(u, v, -0.02, -0.02, 0.25, 0.23, 0.2) +
        0.72 * lobe(u, v, 0.14, 0.03, 0.14, 0.12, -0.3) +
        0.65 * lobe(u, v, 0.04, 0.16, 0.13, 0.11, 0.4);

      // G: Bottom-left organic corner ink blob (behind Fibonacci nautilus)
      const blField =
        lobe(u, v, 0.02, 0.99, 0.26, 0.24, -0.25) +
        0.7 * lobe(u, v, 0.17, 0.94, 0.15, 0.12, 0.35) +
        0.62 * lobe(u, v, 0.06, 0.8, 0.13, 0.11, -0.4);

      // B: Bottom-right organic corner ink blob (behind desk lantern)
      const brField =
        lobe(u, v, 0.98, 0.99, 0.27, 0.25, 0.25) +
        0.72 * lobe(u, v, 0.82, 0.95, 0.16, 0.12, -0.3) +
        0.65 * lobe(u, v, 0.93, 0.79, 0.14, 0.12, 0.35);

      const idx = (y * w + x) * 4;
      data[idx] = Math.round(smoothEdge(tlField, 0.56, 0.24) * 255);
      data[idx + 1] = Math.round(smoothEdge(blField, 0.56, 0.24) * 255);
      data[idx + 2] = Math.round(smoothEdge(brField, 0.56, 0.24) * 255);
      data[idx + 3] = 255;
    }
  }
  return data;
}

const expo = (tau: number, D: number) => (t: number) =>
  (1 - Math.exp(-t / tau)) / (1 - Math.exp(-D / tau));

export function AboutInkHero({
  name,
  location,
  motto,
  portraitUrl,
}: {
  name: string;
  location: string;
  motto: string;
  portraitUrl: string | null;
}) {
  const { viewMode, prefersReducedMotion, theme } = usePortfolio();
  const isNight = theme === "dark";
  const showInteractive = viewMode === "3d" && !prefersReducedMotion;

  const heroRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const l1Ref = useRef<HTMLSpanElement | null>(null);
  const l2Ref = useRef<HTMLSpanElement | null>(null);
  const tagRef = useRef<HTMLParagraphElement | null>(null);
  const authorRef = useRef<HTMLParagraphElement | null>(null);

  const [ready, setReady] = useState(false);
  const [webglOk, setWebglOk] = useState(true);
  const [portrait, setPortrait] = useState(false);
  const isNightRef = useRef(isNight);
  isNightRef.current = isNight;

  const palette = useMemo(
    () =>
      isNight
        ? {
            sandHex: "#0D131D",
            inkHex: "#153252",
            inkStrokeHex: "#E2E8F0",
            sandRgb: [226 / 255, 232 / 255, 240 / 255] as [number, number, number],
            inkRgb: [19 / 255, 45 / 255, 77 / 255] as [number, number, number],
            aquaHex: "#38BDF8",
            textPrimary: "#E2E8F0",
          }
        : {
            sandHex: "#E8E5D9",
            inkHex: "#0B2238",
            inkStrokeHex: "#0B2238",
            sandRgb: [232 / 255, 229 / 255, 217 / 255] as [number, number, number],
            inkRgb: [11 / 255, 34 / 255, 56 / 255] as [number, number, number],
            aquaHex: "#B8E0EC",
            textPrimary: "#0B2238",
          },
    [isNight]
  );

  const extrudedShadow = useMemo(
    () => buildExtrudedShadow(palette.inkStrokeHex),
    [palette.inkStrokeHex]
  );

  const paperNoiseBg = useMemo(() => {
    const svg = encodeURIComponent(
      `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .2 0 0 0 0 .2 0 0 0 0 .25 0 0 0 ${
        isNight ? ".09" : ".07"
      } 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>`
    );
    return `${palette.sandHex} url("data:image/svg+xml,${svg}")`;
  }, [palette.sandHex, isNight]);

  useEffect(() => {
    setWebglOk(isWebGLAvailable());
  }, []);

  useEffect(() => {
    if (!showInteractive) {
      setReady(true);
      return;
    }

    const hero = heroRef.current;
    const canvas = canvasRef.current;
    const scene = sceneRef.current;
    const ring = ringRef.current;
    if (!hero || !canvas || !scene) return;

    const L: LayoutState = {
      s: 1,
      ox: 0,
      oy: 0,
      vw: hero.clientWidth || 1280,
      vh: hero.clientHeight || 720,
      tl: 1,
      portrait: false,
      blob: [
        [0, 0, 1],
        [0, 0, 1],
        [0, 0, 1],
      ],
    };

    const gl = canvas.getContext("webgl2", {
      premultipliedAlpha: true,
      antialias: false,
      alpha: true,
    });

    let prog: WebGLProgram | null = null;
    let trailProg: WebGLProgram | null = null;
    let fbo: WebGLFramebuffer | null = null;
    let trailTex: WebGLTexture | null = null;
    let blobTex: WebGLTexture | null = null;
    let textTex: WebGLTexture | null = null;
    let quadVAO: WebGLVertexArrayObject | null = null;
    let instVAO: WebGLVertexArrayObject | null = null;
    let instBuf: WebGLBuffer | null = null;
    let haveFloat = false;
    let dpr = 1;
    let cw = 1;
    let ch = 1;
    let tw = 1;
    let th = 1;

    const pts: TrailPoint[] = [];
    const textCanvas = document.createElement("canvas");
    const tctx = textCanvas.getContext("2d");
    const blobOff: [[number, number], [number, number], [number, number]] = [
      [0, 0],
      [0, 0],
      [0, 0],
    ];
    const inst = new Float32Array(MAX_POINTS * 3);

    const compileShader = (type: number, src: string) => {
      if (!gl) return null;
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const linkProgram = (vsSrc: string, fsSrc: string) => {
      if (!gl) return null;
      const vs = compileShader(gl.VERTEX_SHADER, vsSrc);
      const fs = compileShader(gl.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) return null;
      const p = gl.createProgram();
      if (!p) return null;
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        gl.deleteProgram(p);
        return null;
      }
      return p;
    };

    const initGL = (): boolean => {
      if (!gl) return false;
      haveFloat =
        !!gl.getExtension("EXT_color_buffer_float") ||
        !!gl.getExtension("EXT_color_buffer_half_float");

      trailProg = linkProgram(
        `#version 300 es
        layout(location=0) in vec2 aQ;
        layout(location=1) in vec3 aP;
        uniform vec3 uF; uniform vec2 uRes; uniform float uR;
        out vec2 vD; out float vW;
        void main() {
          vec2 c = uF.xy + aP.xy * uF.z;
          float r = uR * uF.z * 2.4;
          vec2 p = c + aQ * r;
          vD = aQ * 2.4;
          vW = aP.z;
          vec2 ndc = p / uRes * 2.0 - 1.0;
          gl_Position = vec4(ndc.x, -ndc.y, 0.0, 1.0);
        }`,
        `#version 300 es
        precision highp float;
        in vec2 vD; in float vW;
        out vec4 o;
        void main() {
          float d2 = dot(vD, vD);
          o = vec4(vW * exp(-d2) * ${haveFloat ? "1.0" : "0.25"}, 0.0, 0.0, 1.0);
        }`
      );

      prog = linkProgram(
        `#version 300 es
        layout(location=0) in vec2 aQ;
        out vec2 vUv;
        void main() {
          vUv = aQ * 0.5 + 0.5;
          gl_Position = vec4(aQ, 0.0, 1.0);
        }`,
        `#version 300 es
        precision highp float;
        in vec2 vUv;
        out vec4 o;
        uniform sampler2D uBlob, uTrail, uText;
        uniform vec3 uF; uniform vec2 uRes; uniform float uDpr;
        uniform vec2 uO0, uO1, uO2;
        uniform vec3 uB0, uB1, uB2;
        uniform vec3 uInk, uSand;
        uniform float uTrailK;

        float hash(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        void main() {
          vec2 px = vec2(vUv.x, 1.0 - vUv.y) * uRes;
          vec2 fp = (px - uF.xy) / uF.z;
          vec2 sz = vec2(${FRAME_W}.0, ${FRAME_H}.0);
          float f = texture(uBlob, ((px - uB0.xy) / uB0.z - uO0) / sz).r
                  + texture(uBlob, ((px - uB1.xy) / uB1.z - uO1) / sz).g
                  + texture(uBlob, ((px - uB2.xy) / uB2.z - uO2) / sz).b;
          f += texture(uTrail, vUv).r * uTrailK;
          float aa = max(fwidth(f) * 0.75, 1e-3);
          float a = smoothstep(0.5 - aa, 0.5 + aa, f);
          if (a <= 0.0) { o = vec4(0.0); return; }

          vec3 col = uInk;
          vec2 cell = floor(fp / 22.0);
          vec2 h2 = vec2(hash(cell), hash(cell + 17.3));
          float st = 0.0;
          if (h2.x > 0.8) {
            vec2 c = (cell + 0.2 + 0.6 * vec2(hash(cell + 3.1), hash(cell + 9.7))) * 22.0;
            float r = mix(0.55, 1.5, h2.y) * uF.z + 0.35 * uDpr;
            float d = length(fp - c) * uF.z;
            st = smoothstep(r, r - 0.9 * uDpr, d) * mix(0.45, 1.0, h2.y);
          }
          col = mix(col, uSand, st);
          float t = texture(uText, vec2(vUv.x, 1.0 - vUv.y)).a;
          col = mix(col, uSand, t);
          o = vec4(col * a, a);
        }`
      );

      if (!prog || !trailProg) return false;

      const quad = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
      const qb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, qb);
      gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);

      quadVAO = gl.createVertexArray();
      gl.bindVertexArray(quadVAO);
      gl.bindBuffer(gl.ARRAY_BUFFER, qb);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

      instVAO = gl.createVertexArray();
      gl.bindVertexArray(instVAO);
      gl.bindBuffer(gl.ARRAY_BUFFER, qb);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

      instBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, instBuf);
      gl.bufferData(gl.ARRAY_BUFFER, MAX_POINTS * 12, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
      gl.vertexAttribDivisor(1, 1);
      gl.bindVertexArray(null);

      blobTex = gl.createTexture();
      textTex = gl.createTexture();
      trailTex = gl.createTexture();
      fbo = gl.createFramebuffer();

      for (const tex of [blobTex, textTex, trailTex]) {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      }

      const bw = 256;
      const bh = 170;
      const mask = buildCornerBlobTexture(bw, bh);
      gl.bindTexture(gl.TEXTURE_2D, blobTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, bw, bh, 0, gl.RGBA, gl.UNSIGNED_BYTE, mask);
      return true;
    };

    const resizeGL = () => {
      if (!gl || !trailTex || !fbo) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = Math.max(1, Math.round(L.vw * dpr));
      ch = Math.max(1, Math.round(L.vh * dpr));
      canvas.width = cw;
      canvas.height = ch;
      tw = Math.max(1, Math.round(cw / 4));
      th = Math.max(1, Math.round(ch / 4));
      gl.bindTexture(gl.TEXTURE_2D, trailTex);
      if (haveFloat) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, tw, th, 0, gl.RGBA, gl.HALF_FLOAT, null);
      } else {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, trailTex, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      textCanvas.width = cw;
      textCanvas.height = ch;
    };

    const wrapLines = (ctx2d: CanvasRenderingContext2D, text: string, maxW: number) => {
      const out: string[] = [];
      let line = "";
      for (const word of text.split(" ")) {
        const test = line ? `${line} ${word}` : word;
        if (ctx2d.measureText(test).width > maxW && line) {
          out.push(line);
          line = word;
        } else {
          line = test;
        }
      }
      if (line) out.push(line);
      return out;
    };

    const drawRevealText = () => {
      if (!gl || !tctx || !textTex) return;
      const l1El = l1Ref.current;
      const l2El = l2Ref.current;
      const tagEl = tagRef.current;
      if (!l1El || !l2El || !tagEl) return;

      const heroRect = hero.getBoundingClientRect();
      const l1r = l1El.getBoundingClientRect();
      const l2r = l2El.getBoundingClientRect();
      const tagr = tagEl.getBoundingClientRect();

      const t = {
        left: Math.min(l1r.left, l2r.left) - heroRect.left,
        top: l1r.top - heroRect.top,
        height: l2r.bottom - l1r.top,
      };
      const tagLeft = tagr.left - heroRect.left;
      const tagTop = tagr.top - heroRect.top;

      tctx.setTransform(1, 0, 0, 1, 0, 0);
      tctx.clearRect(0, 0, cw, ch);
      tctx.fillStyle = "#fff";
      tctx.textBaseline = "alphabetic";

      const head = ["Behind the Work:", "Why I build & teach"];
      let hs = Math.max(24, l1r.height * 0.56);
      tctx.font = `500 ${hs * dpr}px var(--font-rubik), Rubik, sans-serif`;
      if (L.portrait) {
        const wmax = Math.max(...head.map((s) => tctx.measureText(s).width)) / dpr;
        if (wmax > 0) {
          hs *= Math.min(1.2, (L.vw - 44) / wmax);
          tctx.font = `500 ${hs * dpr}px var(--font-rubik), Rubik, sans-serif`;
        }
      }
      const lh = hs * 1.14;
      const top = t.top + (t.height - lh * head.length) * 0.3;
      head.forEach((line, idx) => {
        tctx.fillText(line, (t.left + l1r.height * 0.02) * dpr, (top + lh * (idx + 0.82)) * dpr);
      });

      const bodyLines = [
        "Originally from Uttar Pradesh, researching AI &",
        "Computer Science & Engineering at NIT Delhi.",
        "I pair formal math with reproducible code,",
        "and build open tools toward a July 2027 PhD.",
      ];
      const tagFs = parseFloat(getComputedStyle(tagEl).fontSize) * (L.portrait ? 1 : L.s);
      const bs = Math.max(12, tagFs);
      tctx.font = `500 ${bs * 1.04 * dpr}px var(--font-rubik), Rubik, sans-serif`;
      const blh = bs * 1.48;
      const wrapped = L.portrait
        ? wrapLines(tctx, bodyLines.join(" "), Math.max(200, tagr.width * dpr))
        : bodyLines;
      wrapped.forEach((line, idx) => {
        tctx.fillText(line, tagLeft * dpr, (tagTop + blh * (idx + 0.8)) * dpr);
      });

      gl.bindTexture(gl.TEXTURE_2D, textTex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, textCanvas);
    };

    const layout = () => {
      const vw = hero.clientWidth || window.innerWidth;
      const vh = hero.clientHeight || window.innerHeight;
      L.vw = vw;
      L.vh = vh;
      L.portrait = vw < 820 || vh > vw * 1.05;
      setPortrait(L.portrait);

      if (!L.portrait) {
        L.s = Math.max((vw / FRAME_W) * 0.88, vh / FRAME_H);
        L.ox = (vw - FRAME_W * L.s) / 2;
        L.oy = Math.min(0, vh - FRAME_H * L.s) * 0.3;
        hero.style.setProperty("--n", L.s.toFixed(4));
        hero.style.setProperty("--pt", "0px");
      } else {
        const n = Math.max(0.62, Math.min(1, vw / 760));
        hero.style.setProperty("--n", n.toFixed(4));
        const sT = Math.min(0.75, (vw * 0.6) / 411);
        L.tl = sT;
        hero.style.setProperty("--pt", `${Math.min(96, 100 * sT).toFixed(1)}px`);
        const authorRect = authorRef.current?.getBoundingClientRect();
        const heroRect = hero.getBoundingClientRect();
        const copyBottom = authorRect ? authorRect.bottom - heroRect.top + 8 : vh * 0.45;
        const avail = Math.max(vh * 0.42, vh - copyBottom);
        L.s = Math.min(avail / 885, (vw * 2.0) / FRAME_W);
        const focusX = 0.66 * FRAME_W;
        L.ox = Math.min(0, Math.max(vw - FRAME_W * L.s, vw / 2 - focusX * L.s));
        L.oy = vh - FRAME_H * L.s;
      }

      const fr: [number, number, number] = [L.ox, L.oy, L.s];
      L.blob = [L.portrait ? [0, 0, L.tl] : fr, fr, fr];
      hero.style.setProperty("--s", L.s.toFixed(5));
      hero.style.setProperty("--ox", `${L.ox.toFixed(2)}px`);
      hero.style.setProperty("--oy", `${L.oy.toFixed(2)}px`);
      hero.style.setProperty("--ring", `${Math.max(46, 70 * L.s).toFixed(1)}px`);
      resizeGL();
      drawRevealText();
    };

    const renderGL = (now: number) => {
      if (!gl || !prog || !trailProg || !quadVAO || !instVAO || !instBuf) return;

      let n = 0;
      for (let i = 0; i < pts.length && n < MAX_POINTS; i++) {
        const p = pts[i]!;
        const w = trailWeight(p, now);
        if (w <= 0) continue;
        inst[n * 3] = p.x;
        inst[n * 3 + 1] = p.y;
        inst[n * 3 + 2] = w * p.w;
        n++;
      }

      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, tw, th);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      if (n > 0) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.useProgram(trailProg);
        gl.uniform3f(
          gl.getUniformLocation(trailProg, "uF"),
          (L.ox / 4) * dpr,
          (L.oy / 4) * dpr,
          (L.s / 4) * dpr
        );
        gl.uniform2f(gl.getUniformLocation(trailProg, "uRes"), tw, th);
        gl.uniform1f(gl.getUniformLocation(trailProg, "uR"), TRAIL_RADIUS);
        gl.bindVertexArray(instVAO);
        gl.bindBuffer(gl.ARRAY_BUFFER, instBuf);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, inst.subarray(0, n * 3));
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, n);
        gl.disable(gl.BLEND);
      }

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, cw, ch);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);

      const u = (k: string) => gl.getUniformLocation(prog!, k);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, blobTex);
      gl.uniform1i(u("uBlob"), 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, trailTex);
      gl.uniform1i(u("uTrail"), 1);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, textTex);
      gl.uniform1i(u("uText"), 2);

      gl.uniform3f(u("uF"), L.ox * dpr, L.oy * dpr, L.s * dpr);
      gl.uniform2f(u("uRes"), cw, ch);
      gl.uniform1f(u("uDpr"), dpr);

      for (let i = 0; i < 3; i++) {
        const b = L.blob[i]!;
        gl.uniform3f(u(`uB${i}`), b[0] * dpr, b[1] * dpr, b[2] * dpr);
      }

      gl.uniform2f(u("uO0"), blobOff[0][0], blobOff[0][1]);
      gl.uniform2f(u("uO1"), blobOff[1][0], blobOff[1][1]);
      gl.uniform2f(u("uO2"), blobOff[2][0], blobOff[2][1]);

      const night = isNightRef.current;
      const inkRgb = night ? [19 / 255, 45 / 255, 77 / 255] : [11 / 255, 34 / 255, 56 / 255];
      const sandRgb = night ? [226 / 255, 232 / 255, 240 / 255] : [232 / 255, 229 / 255, 217 / 255];
      gl.uniform3f(u("uInk"), inkRgb[0]!, inkRgb[1]!, inkRgb[2]!);
      gl.uniform3f(u("uSand"), sandRgb[0]!, sandRgb[1]!, sandRgb[2]!);
      gl.uniform1f(u("uTrailK"), haveFloat ? 1 : 4);

      gl.bindVertexArray(quadVAO);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    let raf = 0;
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const tick = (now: number) => {
      raf = 0;
      for (let i = 0; i < pts.length; i++) {
        const pt = pts[i]!;
        if (trailWeight(pt, now) <= 0 && (now - pt.t) / 1000 > GROW_SEC) {
          pts.splice(i, 1);
          i--;
        }
      }
      renderGL(now);
      if (pts.length > 0) kick();
    };

    const ok = initGL();
    if (!ok) {
      setWebglOk(false);
    }

    let lastPt: [number, number] | null = null;
    let ringOn = false;

    const toLocal = (clientX: number, clientY: number): [number, number] => {
      const rect = hero.getBoundingClientRect();
      return [clientX - rect.left, clientY - rect.top];
    };

    const toFrame = (lx: number, ly: number): [number, number] => [
      (lx - L.ox) / L.s,
      (ly - L.oy) / L.s,
    ];

    const addPoint = (fx: number, fy: number, w: number) => {
      pts.push({ x: fx, y: fy, t: performance.now(), w });
      if (pts.length > MAX_POINTS) pts.splice(0, pts.length - MAX_POINTS);
    };

    const paint = (lx: number, ly: number) => {
      const [fx, fy] = toFrame(lx, ly);
      if (!lastPt) {
        addPoint(fx, fy, 1.0);
        lastPt = [fx, fy];
        kick();
        return;
      }
      const dx = fx - lastPt[0];
      const dy = fy - lastPt[1];
      const d = Math.hypot(dx, dy);
      const step = TRAIL_RADIUS * 0.25;
      if (d < step) return;
      const k = Math.floor(d / step);
      for (let i = 1; i <= k; i++) {
        const frac = (i / k) * ((k * step) / d);
        addPoint(lastPt[0] + dx * frac, lastPt[1] + dy * frac, 0.31);
      }
      lastPt = [
        lastPt[0] + (dx * (k * step)) / d,
        lastPt[1] + (dy * (k * step)) / d,
      ];
      kick();
    };

    const moveRing = (lx: number, ly: number) => {
      if (!ring) return;
      ring.style.transform = `translate(${lx}px, ${ly}px)`;
      if (!ringOn) {
        ringOn = true;
        ring.style.opacity = "1";
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const [lx, ly] = toLocal(e.clientX, e.clientY);
      moveRing(lx, ly);
      if (e.pointerType === "mouse" || e.buttons > 0) {
        paint(lx, ly);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      lastPt = null;
      const [lx, ly] = toLocal(e.clientX, e.clientY);
      moveRing(lx, ly);
      paint(lx, ly);
    };

    const onPointerLeave = () => {
      ringOn = false;
      if (ring) ring.style.opacity = "0";
      lastPt = null;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        ringOn = false;
        if (ring) ring.style.opacity = "0";
        lastPt = null;
      }
    };

    hero.addEventListener("pointermove", onPointerMove);
    hero.addEventListener("pointerdown", onPointerDown);
    hero.addEventListener("pointerleave", onPointerLeave);
    hero.addEventListener("pointerup", onPointerUp);

    const runIntro = () => {
      const T0 = performance.now();
      const settle = (
        key: string,
        opts: {
          dx?: number;
          dy?: number;
          sc?: number;
          tau: number;
          dur: number;
          path?: (t: number) => [number, number, number];
        }
      ) => {
        const el = scene.querySelector<HTMLElement>(`[data-k="${key}"]`);
        if (!el || typeof el.animate !== "function") return;
        const fn = expo(opts.tau, opts.dur);
        const frames: Keyframe[] = [];
        const N = 48;
        for (let i = 0; i <= N; i++) {
          const t = (opts.dur * i) / N;
          const p = fn(t);
          let x: number;
          let y: number;
          let s: number;
          if (opts.path) {
            const q = opts.path(t);
            x = q[0];
            y = q[1];
            s = q[2];
          } else {
            x = (opts.dx ?? 0) * (1 - p);
            y = (opts.dy ?? 0) * (1 - p);
            s = (opts.sc ?? 1) + (1 - (opts.sc ?? 1)) * p;
          }
          frames.push({
            offset: i / N,
            transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${s.toFixed(4)})`,
          });
        }
        el.animate(frames, {
          duration: opts.dur * 1000,
          delay: 150,
          easing: "linear",
          fill: "backwards",
        });
      };

      const jx = expo(0.38, 2.8);
      const jy = expo(0.6, 2.8);
      settle("constellation", {
        tau: 1,
        dur: 2.8,
        path: (t) => [-619 * (1 - jx(t)), 151 * (1 - jy(t)), 0.5 + 0.5 * jy(t)],
      });
      settle("portrait", { dx: 33, dy: -173, sc: 1.2, tau: 1.27, dur: 3.65 });
      settle("manuscript", { dx: 29, dy: -105, sc: 1.1, tau: 1.15, dur: 3.3 });
      settle("nautilus", { dx: 27, dy: -86, sc: 1.06, tau: 1.3, dur: 3.6 });
      settle("lantern", { dx: 0, dy: -19, sc: 1, tau: 0.4, dur: 1.3 });

      const bl = expo(1.3, 3.6);
      const br = expo(0.4, 1.3);
      let introRaf = 0;
      const stepBlobs = (now: number) => {
        const t = Math.max(0, (now - T0) / 1000 - 0.15);
        const p1 = bl(Math.min(t, 3.6));
        const p2 = br(Math.min(t, 1.3));
        blobOff[1] = [13 * (1 - p1), -43 * (1 - p1)];
        blobOff[2] = [0, -19 * (1 - p2)];
        kick();
        if (t < 3.6) introRaf = requestAnimationFrame(stepBlobs);
      };
      introRaf = requestAnimationFrame(stepBlobs);
      return () => cancelAnimationFrame(introRaf);
    };

    let cancelIntro: (() => void) | undefined;
    document.fonts.ready.then(() => {
      layout();
      setReady(true);
      cancelIntro = runIntro();
      kick();
    });

    const onResize = () => {
      layout();
      kick();
    };
    window.addEventListener("resize", onResize);
    layout();

    return () => {
      cancelAnimationFrame(raf);
      cancelIntro?.();
      hero.removeEventListener("pointermove", onPointerMove);
      hero.removeEventListener("pointerdown", onPointerDown);
      hero.removeEventListener("pointerleave", onPointerLeave);
      hero.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
    };
  }, [showInteractive, theme]);

  // Quick Academic View / Reduced Motion clean text-first hero
  if (!showInteractive) {
    return (
      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 lg:pt-16">
        <div className="academic-card flex flex-col items-start gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
          {portraitUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={portraitUrl}
              alt={name}
              className="h-28 w-28 shrink-0 rounded-2xl border border-border object-cover shadow-sm"
            />
          )}
          <div className="space-y-2">
            <p className="font-mono text-xs uppercase tracking-widest text-accent">
              Profile &amp; Direction
            </p>
            <h1 className="font-editorial text-3xl font-semibold text-ink sm:text-4xl">
              {name}
            </h1>
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              <MapPin className="h-3.5 w-3.5 text-accent" />
              {location} · Originally from Uttar Pradesh, India
            </p>
            <p className="font-editorial text-sm italic text-ink-muted">
              &ldquo;{motto}&rdquo;
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={heroRef}
      style={{
        background: paperNoiseBg,
        color: palette.textPrimary,
      }}
      className="relative h-[calc(100vh-4rem)] min-h-[600px] w-full overflow-hidden touch-pan-y select-none border-b border-border"
    >
      {/* Layer 1: Giant Extruded Typography & Mono Copy (Covered by Ink) */}
      <div
        className={
          portrait
            ? "pointer-events-none relative left-0 top-0 w-full px-6"
            : "pointer-events-none absolute left-0 top-0 h-[968px] w-[1440px] origin-top-left"
        }
        style={
          portrait
            ? { paddingTop: "var(--pt, 48px)" }
            : {
                transform: "translate(var(--ox, 0px), var(--oy, 0px)) scale(var(--s, 1))",
              }
        }
      >
        <h1
          aria-label={name}
          className={`${
            portrait ? "relative" : "absolute left-0 top-0"
          } whitespace-nowrap leading-none transition-opacity duration-700 ${
            ready ? "opacity-100" : "opacity-0"
          }`}
          style={{
            fontFamily: "var(--font-rubik), Rubik, sans-serif",
            fontWeight: 800,
            color: palette.sandHex,
          }}
        >
          <span
            ref={l1Ref}
            className={portrait ? "relative block" : "absolute block"}
            style={{
              left: portrait ? undefined : "71px",
              top: portrait ? undefined : "198px",
              fontSize: portrait ? "min(16vw, 76px)" : "112px",
              WebkitTextStroke: `.07em ${palette.inkStrokeHex}`,
              paintOrder: "stroke fill",
              textShadow: extrudedShadow,
            }}
          >
            AKASH
          </span>
          <span
            ref={l2Ref}
            className={portrait ? "relative block -mt-1" : "absolute block"}
            style={{
              left: portrait ? undefined : "68px",
              top: portrait ? undefined : "316px",
              fontSize: portrait ? "min(12.2vw, 62px)" : "96px",
              letterSpacing: ".03em",
              WebkitTextStroke: `.07em ${palette.inkStrokeHex}`,
              paintOrder: "stroke fill",
              textShadow: extrudedShadow,
            }}
          >
            CHAURASIYA
          </span>
        </h1>

        <p
          ref={tagRef}
          className={`${
            portrait ? "relative mt-5 max-w-md" : "absolute whitespace-nowrap"
          } font-mono font-medium`}
          style={{
            left: portrait ? undefined : "68px",
            top: portrait ? undefined : "492px",
            fontSize: portrait ? "max(13px, min(3.5vw, 17px))" : "17.7px",
            lineHeight: portrait ? "1.5" : "27.1px",
            letterSpacing: ".05em",
            color: palette.textPrimary,
          }}
        >
          From Uttar Pradesh to NIT Delhi — turning
          {!portrait && <br />}{" "}
          mathematical curiosity into deployable AI.
        </p>

        <p
          ref={authorRef}
          className={`${portrait ? "relative mt-3" : "absolute"} font-mono font-medium`}
          style={{
            left: portrait ? undefined : "68px",
            top: portrait ? undefined : "574px",
            fontSize: portrait ? "max(12px, min(3.1vw, 15px))" : "14.5px",
            lineHeight: "25px",
            letterSpacing: ".05em",
            color: palette.textPrimary,
            opacity: 0.85,
          }}
        >
          {location} · Targeting Full-Time PhD (July 2027)
        </p>
      </div>

      {/* Layer 2: WebGL2 Liquid Metaball Ink Canvas (corner blobs + stars + reveal text) */}
      {webglOk && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 block h-full w-full"
        />
      )}

      {/* Layer 3: Bespoke Engraved / Archival Cutouts Sitting ABOVE the Ink */}
      <div
        ref={sceneRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 h-[968px] w-[1440px] origin-top-left"
        style={{
          transform: "translate(var(--ox, 0px), var(--oy, 0px)) scale(var(--s, 1))",
        }}
      >
        {/* Center-Floor Compass & Trajectory Arc (anchor position) */}
        <div
          data-k="compass"
          className="absolute will-change-transform"
          style={{ left: "560px", top: "660px", width: "410px" }}
        >
          <svg viewBox="0 0 420 260" className="h-auto w-full drop-shadow-sm" fill="none">
            <circle cx="210" cy="135" r="96" stroke={palette.inkStrokeHex} strokeWidth="2.4" strokeDasharray="6 6" />
            <circle cx="210" cy="135" r="72" fill={palette.sandHex} stroke={palette.inkStrokeHex} strokeWidth="2.6" />
            <path d="M210 38 L224 124 L210 135 L196 124 Z" fill={palette.aquaHex} stroke={palette.inkStrokeHex} strokeWidth="2" />
            <path d="M210 232 L224 146 L210 135 L196 146 Z" fill={palette.inkStrokeHex} />
            <path d="M114 135 H306 M210 39 V231" stroke={palette.inkStrokeHex} strokeWidth="1.4" opacity="0.45" />
            <text x="64" y="236" fill={palette.inkStrokeHex} fontSize="13" fontFamily="monospace" fontWeight="700">
              UP → NIT DELHI → PHD 2027
            </text>
          </svg>
        </div>

        {/* Bottom-Left Fibonacci Spiral Engraving (nautilus slot over ink blob) */}
        <div
          data-k="nautilus"
          className="absolute will-change-transform"
          style={{ left: "44px", top: "686px", width: "200px" }}
        >
          <svg viewBox="0 0 220 220" className="h-auto w-full" fill="none">
            <circle cx="110" cy="110" r="88" fill={palette.sandHex} stroke={palette.inkStrokeHex} strokeWidth="3" />
            <path
              d="M115 118c-8 6-21 1-21-11 0-16 19-24 33-15 19 12 16 42-3 53-26 15-58-3-61-32-5-35 27-62 62-59 42 3 66 47 54 87-14 47-72 67-115 43-35-20-50-67-30-108"
              stroke={palette.inkStrokeHex}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <circle cx="110" cy="110" r="8" fill={palette.aquaHex} stroke={palette.inkStrokeHex} strokeWidth="2.5" />
          </svg>
        </div>

        {/* Lower-Mid Neural & Code Manuscript (sub slot) */}
        <div
          data-k="manuscript"
          className="absolute will-change-transform"
          style={{ left: "298px", top: "596px", width: "330px" }}
        >
          <svg viewBox="0 0 340 220" className="h-auto w-full drop-shadow-md" fill="none">
            <rect x="24" y="28" width="292" height="168" rx="14" fill={palette.sandHex} stroke={palette.inkStrokeHex} strokeWidth="3" />
            <rect x="38" y="42" width="264" height="140" rx="8" fill={palette.aquaHex} fillOpacity="0.35" stroke={palette.inkStrokeHex} strokeWidth="1.5" />
            <text x="54" y="82" fill={palette.inkStrokeHex} fontSize="17" fontFamily="monospace" fontWeight="700">
              EKTA // JUST-IN-TIME
            </text>
            <path d="M54 102 H276 M54 126 H244 M54 150 H212" stroke={palette.inkStrokeHex} strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="268" cy="144" r="18" fill={palette.aquaHex} stroke={palette.inkStrokeHex} strokeWidth="2.5" />
            <path d="M261 144 L267 150 L277 138" stroke={palette.inkStrokeHex} strokeWidth="2.6" strokeLinecap="round" />
          </svg>
        </div>

        {/* Bottom-Right Deep-Work Scholar Lantern / Desk Nib (angler slot) */}
        <div
          data-k="lantern"
          className="absolute will-change-transform"
          style={{ left: "1105px", top: "686px", width: "260px" }}
        >
          <svg viewBox="0 0 260 220" className="h-auto w-full" fill="none">
            <circle cx="132" cy="108" r="76" fill={palette.aquaHex} fillOpacity="0.28" />
            <path d="M132 34 L178 134 L132 184 L86 134 Z" fill={palette.sandHex} stroke={palette.inkStrokeHex} strokeWidth="3.2" strokeLinejoin="round" />
            <circle cx="132" cy="112" r="14" fill={palette.aquaHex} stroke={palette.inkStrokeHex} strokeWidth="2.5" />
            <path d="M132 34 V112" stroke={palette.inkStrokeHex} strokeWidth="2.5" />
            <text x="72" y="206" fill={palette.inkStrokeHex} fontSize="13" fontFamily="monospace" fontWeight="700">
              OPEN KNOWLEDGE
            </text>
          </svg>
        </div>

        {/* Sweeping Top-Mid Constellation Astrolabe (jelly arc trajectory) */}
        <div
          data-k="constellation"
          className="absolute will-change-transform"
          style={{ left: "640px", top: "88px", width: "330px" }}
        >
          <svg viewBox="0 0 340 380" className="h-auto w-full" fill="none">
            <circle cx="170" cy="175" r="118" stroke={palette.inkStrokeHex} strokeWidth="2.5" strokeDasharray="8 6" />
            <ellipse cx="170" cy="175" rx="145" ry="68" transform="rotate(-24 170 175)" stroke={palette.inkStrokeHex} strokeWidth="2.5" />
            <ellipse cx="170" cy="175" rx="145" ry="68" transform="rotate(24 170 175)" stroke={palette.aquaHex} strokeWidth="3" />
            <circle cx="170" cy="175" r="46" fill={palette.sandHex} stroke={palette.inkStrokeHex} strokeWidth="3" />
            <path d="M120 120 L170 175 L234 142 M170 175 L146 238 M170 175 L218 228" stroke={palette.inkStrokeHex} strokeWidth="2.4" />
            {[
              [170, 175, 11],
              [120, 120, 9],
              [234, 142, 9],
              [146, 238, 8],
              [218, 228, 8],
            ].map(([cx, cy, r], idx) => (
              <circle
                key={idx}
                cx={cx}
                cy={cy}
                r={r}
                fill={idx === 0 ? palette.aquaHex : palette.sandHex}
                stroke={palette.inkStrokeHex}
                strokeWidth="2.8"
              />
            ))}
          </svg>
        </div>

        {/* Centerpiece Engraved Archival Portrait Frame (diver slot) */}
        <div
          data-k="portrait"
          className="absolute will-change-transform"
          style={{ left: "920px", top: "136px", width: "440px" }}
        >
          <div
            className="relative overflow-hidden rounded-[2rem] border-[4px] p-4 shadow-2xl"
            style={{
              backgroundColor: palette.sandHex,
              borderColor: palette.inkStrokeHex,
            }}
          >
            <div
              className="mb-3 flex items-center justify-between border-b pb-2 font-mono text-xs font-bold tracking-widest"
              style={{ borderColor: palette.inkStrokeHex, color: palette.inkStrokeHex }}
            >
              <span>FIG. 01 · PORTRAIT</span>
              <span>NIT DELHI</span>
            </div>
            {portraitUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={portraitUrl}
                alt={name}
                className="aspect-[4/4.3] w-full rounded-xl object-cover grayscale contrast-125"
              />
            ) : (
              <div
                className="flex aspect-[4/4.3] w-full items-center justify-center rounded-xl font-editorial text-7xl font-bold"
                style={{ backgroundColor: palette.aquaHex, color: palette.inkHex }}
              >
                AC
              </div>
            )}
            <div
              className="mt-3 flex items-center justify-between font-mono text-[11px] font-semibold"
              style={{ color: palette.inkStrokeHex }}
            >
              <span>AI · FEDERATED LEARNING · ITS</span>
              <span>EST. 2025–2027</span>
            </div>
          </div>
        </div>
      </div>

      {/* Layer 4: Minimal Interactive Hint + Scroll Cue */}
      <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6">
        <span
          className="rounded-full border px-3 py-1 font-mono text-[11px] font-medium backdrop-blur-sm"
          style={{
            borderColor: `${palette.inkStrokeHex}33`,
            backgroundColor: `${palette.sandHex}cc`,
            color: palette.textPrimary,
          }}
        >
          Move cursor over headline to pour ink &amp; reveal hidden notes
        </span>
        <a
          href="#about-story"
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 font-mono text-[11px] font-semibold transition-transform hover:translate-y-0.5"
          style={{
            borderColor: palette.inkStrokeHex,
            backgroundColor: palette.sandHex,
            color: palette.textPrimary,
          }}
        >
          <span>Study Desk &amp; Stack</span>
          <ArrowDown className="h-3 w-3" />
        </a>
      </div>

      {/* Layer 5: Difference-Blend Cursor Ring */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-30 rounded-full border-[1.5px] border-white opacity-0 mix-blend-difference transition-opacity duration-200 will-change-transform"
        style={{
          width: "var(--ring, 64px)",
          height: "var(--ring, 64px)",
          margin: "calc(var(--ring, 64px) / -2) 0 0 calc(var(--ring, 64px) / -2)",
        }}
      />
    </section>
  );
}
