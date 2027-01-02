import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  Download,
  Eye,
  Grid3x3,
  Loader2,
  Maximize2,
  Minimize2,
  Palette,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import {
  AdminExportFormat,
  EngravingFont,
  FabricationSettings,
  FrameSize,
  PrintabilityReport,
  ReliefMaterial,
  WoodFinish,
} from '../types/map';
import { Dictionary } from '../i18n/translations';
import { DecodedPreviewModel } from '../services/previewDecoder';
import { FRAME_STYLES, getMarkerSocketSpec } from '../data/catalog';

interface Preview3DProps {
  t: Dictionary;
  frame: FrameSize;
  wood: WoodFinish;
  material: ReliefMaterial;
  settings: FabricationSettings;
  previewModel: DecodedPreviewModel | null;
  framePreviewMode?: 'gray' | 'custom';
  allowFullscreen?: boolean;
  isLoading: boolean;
  errorMessage: string | null;
  canAdminExport?: boolean;
  exportingFormat?: AdminExportFormat | null;
  checkingPrintability?: boolean;
  printabilityReport?: PrintabilityReport | null;
  onAdminExport?: (format: AdminExportFormat) => void;
  onToggleMarkerMount?: () => void;
  onToggleMapProvider?: () => void;
  onCheckPrintability?: () => void;
  onToggleFrame: () => void;
  onToggleWireframe: () => void;
  onToggleColorStyle: () => void;
}

function createWoodTexture(baseHex: string, grainHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = grainHex;
    for (let i = 0; i < 42; i++) {
      ctx.globalAlpha = 0.08 + (i % 5) * 0.035;
      ctx.lineWidth = 1 + (i % 3);
      const y = (i / 42) * canvas.height;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= canvas.width; x += 32) {
        const wave = Math.sin(x * 0.02 + i * 0.7) * 3.5;
        ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPlaqueTexture(
  title: string,
  subtitle: string,
  bgHex: string,
  fontStyle: EngravingFont = 'modern',
  isBrass = false
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    if (isBrass) {
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, '#dfc270');
      grad.addColorStop(0.5, '#c79e43');
      grad.addColorStop(1, '#a9802b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = 'rgba(42, 30, 10, 0.55)';
      ctx.lineWidth = 4;
      ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
    } else {
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    const c = new THREE.Color(isBrass ? '#c79e43' : bgHex);
    const lum = 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
    const ink = isBrass ? '#231a0d' : lum < 0.3 ? '#ede4d5' : '#261a10';

    const titleFont =
      fontStyle === 'serif'
        ? '700 48px "Fraunces", Georgia, serif'
        : fontStyle === 'mono'
          ? '600 40px "JetBrains Mono", monospace'
          : '600 46px "Plus Jakarta Sans", sans-serif';
    const subFont =
      fontStyle === 'serif'
        ? '500 24px "Fraunces", Georgia, serif'
        : '500 24px "JetBrains Mono", monospace';

    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = titleFont;
    ctx.fillText(
      (title || 'ŽMI RADIONICA').slice(0, 42).toUpperCase(),
      512,
      62,
      920
    );

    ctx.globalAlpha = 0.78;
    ctx.font = subFont;
    ctx.fillText((subtitle || '').slice(0, 56), 512, 114, 920);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function Preview3D({
  t,
  frame,
  wood,
  material,
  settings,
  previewModel,
  framePreviewMode = 'custom',
  allowFullscreen = false,
  isLoading,
  errorMessage,
  canAdminExport = false,
  exportingFormat = null,
  checkingPrintability = false,
  printabilityReport = null,
  onAdminExport,
  onToggleMarkerMount,
  onToggleMapProvider,
  onCheckPrintability,
  onToggleFrame,
  onToggleWireframe,
  onToggleColorStyle,
}: Preview3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const modelRootRef = useRef<THREE.Group | null>(null);
  const requestRenderRef = useRef<() => void>(() => undefined);
  const zoomHintTimerRef = useRef<number | null>(null);
  const [showZoomHint, setShowZoomHint] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const isFullscreenRef = useRef(false);
  isFullscreenRef.current = isFullscreen;

  useEffect(() => {
    if (!allowFullscreen) {
      setIsFullscreen(false);
    }
  }, [allowFullscreen]);

  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isFullscreen]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#efe9dd');

    const camera = new THREE.PerspectiveCamera(
      36,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.05,
      100
    );
    camera.position.set(0, 3.8, 4.4);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 1.6;
    controls.maxDistance = 11;
    controls.maxPolarAngle = Math.PI / 2.02;

    const hemi = new THREE.HemisphereLight('#fffdf8', '#c6b49c', 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fff5e4', 1.45);
    keyLight.position.set(4.5, 6.5, 4.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    const d = 3.2;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.018;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#d8e6ef', 0.45);
    rimLight.position.set(-4.5, 3.2, -3.5);
    scene.add(rimLight);

    const tablePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.ShadowMaterial({ opacity: 0.14 })
    );
    tablePlane.rotation.x = -Math.PI / 2;
    tablePlane.position.y = -0.02;
    tablePlane.receiveShadow = true;
    scene.add(tablePlane);

    const modelRoot = new THREE.Group();
    scene.add(modelRoot);

    sceneRef.current = scene;
    cameraRef.current = camera;
    controlsRef.current = controls;
    modelRootRef.current = modelRoot;

    // Smooth on-demand rendering (SIG-034): at most ONE rAF queued at a time;
    // runs continuously during interaction/damping and stops completely when settled.
    let rafId = 0;
    let isDisposed = false;
    let isInteracting = false;
    let isUpdatingControls = false;

    const scheduleFrame = () => {
      if (isDisposed || rafId !== 0) return;
      rafId = requestAnimationFrame(renderFrame);
    };

    const renderFrame = () => {
      rafId = 0;
      if (isDisposed) return;
      isUpdatingControls = true;
      const moved = controls.update();
      isUpdatingControls = false;
      renderer.render(scene, camera);
      if (isInteracting || moved) {
        scheduleFrame();
      }
    };

    requestRenderRef.current = scheduleFrame;

    const handleControlStart = () => {
      isInteracting = true;
      scheduleFrame();
    };
    const handleControlEnd = () => {
      isInteracting = false;
      scheduleFrame();
    };
    const handleControlChange = () => {
      if (!isUpdatingControls) {
        scheduleFrame();
      }
    };
    controls.addEventListener('start', handleControlStart);
    controls.addEventListener('end', handleControlEnd);
    controls.addEventListener('change', handleControlChange);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      scheduleFrame();
    });
    resizeObserver.observe(container);

    // Separate page scroll from 3D zoom: Ctrl/Cmd + wheel or trackpad pinch zooms camera;
    // plain wheel / two-finger scroll stops before OrbitControls so the page scrolls naturally.
    const handleWheelCapture = (ev: WheelEvent) => {
      if (isFullscreenRef.current || ev.ctrlKey || ev.metaKey) {
        ev.preventDefault();
        if (zoomHintTimerRef.current !== null) {
          window.clearTimeout(zoomHintTimerRef.current);
          zoomHintTimerRef.current = null;
        }
        setShowZoomHint(false);
      } else {
        ev.stopPropagation();
        setShowZoomHint(true);
        if (zoomHintTimerRef.current !== null) {
          window.clearTimeout(zoomHintTimerRef.current);
        }
        zoomHintTimerRef.current = window.setTimeout(() => {
          setShowZoomHint(false);
          zoomHintTimerRef.current = null;
        }, 1800);
      }
    };
    container.addEventListener('wheel', handleWheelCapture, { capture: true, passive: false });

    // Initial frame
    scheduleFrame();

    return () => {
      isDisposed = true;
      container.removeEventListener('wheel', handleWheelCapture, { capture: true });
      if (zoomHintTimerRef.current !== null) {
        window.clearTimeout(zoomHintTimerRef.current);
        zoomHintTimerRef.current = null;
      }
      if (rafId !== 0) cancelAnimationFrame(rafId);
      requestRenderRef.current = () => undefined;
      controls.removeEventListener('start', handleControlStart);
      controls.removeEventListener('end', handleControlEnd);
      controls.removeEventListener('change', handleControlChange);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    const root = modelRootRef.current;
    if (!root) return;

    const disposableMaterials: THREE.Material[] = [];
    const disposableTextures: THREE.Texture[] = [];
    const disposableGeometries: THREE.BufferGeometry[] = [];

    while (root.children.length > 0) {
      root.remove(root.children[0]);
    }

    const SCALE = 0.01;
    const zUpGroup = new THREE.Group();
    zUpGroup.scale.set(SCALE, SCALE, SCALE);
    zUpGroup.rotation.x = -Math.PI / 2;
    root.add(zUpGroup);

    const longestMm = Math.max(frame.innerWidthMm, frame.innerHeightMm);

    // 1. Decoded Tier 1 open-shell preview scaled to fit flush inside the solid wood frame
    if (previewModel) {
      const isNatural = settings.colorStyle === 'natural';
      const hasVertColors = Boolean(previewModel.baseGeometry.getAttribute('color'));
      const useVertColors = isNatural && hasVertColors;

      const baseMat = new THREE.MeshStandardMaterial({
        color: useVertColors ? '#ffffff' : settings.baseColorHex || material.hex,
        vertexColors: useVertColors,
        roughness: material.roughness,
        metalness: 0.03,
        wireframe: settings.wireframe,
        side: THREE.DoubleSide,
        shadowSide: THREE.FrontSide,
      });
      const waterMat = new THREE.MeshStandardMaterial({
        color: settings.waterColorHex || (isNatural ? '#2a7ab8' : '#1767a3'),
        roughness: 0.16,
        metalness: 0.15,
        wireframe: settings.wireframe,
        side: THREE.DoubleSide,
        shadowSide: THREE.FrontSide,
      });
      const parkMat = new THREE.MeshStandardMaterial({
        color: isNatural ? '#5a8f54' : settings.greeneryColorHex,
        roughness: 0.85,
        wireframe: settings.wireframe,
        side: THREE.DoubleSide,
        shadowSide: THREE.FrontSide,
      });
      const hasDetailColors = Boolean(previewModel.detailsGeometry.getAttribute('color'));
      const hasRoadColors = Boolean(previewModel.roadsGeometry.getAttribute('color'));
      const hasBldgColors = Boolean(previewModel.buildingsGeometry.getAttribute('color'));
      const useDetailVertColors = isNatural && hasDetailColors;
      const useRoadVertColors = isNatural && hasRoadColors;
      const useBldgVertColors = isNatural && hasBldgColors;

      const detailMat = new THREE.MeshStandardMaterial({
        color: useDetailVertColors
          ? '#ffffff'
          : isNatural
            ? '#9ca49b'
            : settings.detailsColorHex,
        vertexColors: useDetailVertColors,
        roughness: material.roughness,
        metalness: 0.03,
        wireframe: settings.wireframe,
        side: THREE.DoubleSide,
        shadowSide: THREE.FrontSide,
      });
      const roadMat = new THREE.MeshStandardMaterial({
        color: useRoadVertColors
          ? '#ffffff'
          : isNatural
            ? '#5e646c'
            : settings.roadColorHex,
        vertexColors: useRoadVertColors,
        roughness: 0.74,
        wireframe: settings.wireframe,
        side: THREE.DoubleSide,
        shadowSide: THREE.FrontSide,
      });
      const bldgMat = new THREE.MeshStandardMaterial({
        color: useBldgVertColors
          ? '#ffffff'
          : isNatural
            ? '#9ea4ac'
            : settings.buildingColorHex,
        vertexColors: useBldgVertColors,
        roughness: Math.max(0.45, material.roughness - 0.12),
        metalness: 0.04,
        wireframe: settings.wireframe,
        side: THREE.DoubleSide,
        shadowSide: THREE.FrontSide,
      });
      const routeMat = new THREE.MeshStandardMaterial({
        color: settings.route?.color || '#ffffff',
        vertexColors: !settings.route?.color && Boolean(previewModel.routeGeometry.getAttribute('color')),
        roughness: 0.38,
        metalness: 0.08,
        wireframe: settings.wireframe,
        side: THREE.DoubleSide,
        shadowSide: THREE.FrontSide,
      });
      const markerMat = new THREE.MeshStandardMaterial({
        color: '#ffffff',
        vertexColors: true,
        roughness: 0.3,
        metalness: 0.1,
        wireframe: settings.wireframe,
        side: THREE.DoubleSide,
        shadowSide: THREE.FrontSide,
      });
      disposableMaterials.push(baseMat, waterMat, parkMat, detailMat, roadMat, bldgMat, routeMat, markerMat);

      const previewGroup = new THREE.Group();
      previewGroup.scale.set(longestMm, longestMm, longestMm);

      const parts: Array<[THREE.BufferGeometry, THREE.Material]> = [
        [previewModel.baseGeometry, baseMat],
        [previewModel.parksGeometry, parkMat],
        [previewModel.detailsGeometry, detailMat],
        [previewModel.waterGeometry, waterMat],
        [previewModel.roadsGeometry, roadMat],
        [previewModel.buildingsGeometry, bldgMat],
        [previewModel.routeGeometry, routeMat],
        [previewModel.markersGeometry, markerMat],
      ];

      for (const [geom, mat] of parts) {
        const pos = geom.getAttribute('position');
        if (!pos || pos.count === 0) continue;
        const m = new THREE.Mesh(geom, mat);
        m.castShadow = true;
        m.receiveShadow = true;
        previewGroup.add(m);
      }
      zUpGroup.add(previewGroup);

      // Water backing sheet sitting beneath water cutout through-holes (uses chosen waterColorHex!)
      if (previewModel.hasWaterCutout) {
        const glossyGeom = new THREE.PlaneGeometry(
          frame.innerWidthMm - 0.4,
          frame.innerHeightMm - 0.4
        );
        const lipZ = Math.max(0.3, settings.baseThicknessMm * 0.12);
        glossyGeom.translate(0, 0, Math.max(0.08, lipZ - 0.04));
        const glossyMat = new THREE.MeshStandardMaterial({
          color: settings.waterColorHex || '#1767a3',
          roughness: 0.08,
          metalness: 0.25,
        });
        disposableGeometries.push(glossyGeom);
        disposableMaterials.push(glossyMat);
        const glossySheet = new THREE.Mesh(glossyGeom, glossyMat);
        glossySheet.receiveShadow = true;
        zUpGroup.add(glossySheet);
      }
    }

    // 2. Neutral studio gray frame (Tab 2) OR full custom frame profile & engraving (Tab 3)
    if (settings.showFrame) {
      const isGray = framePreviewMode === 'gray';
      const frameStyle =
        FRAME_STYLES.find((s) => s.id === settings.frameStyleId) ?? FRAME_STYLES[0];

      let frameMat: THREE.MeshStandardMaterial;
      let frameBgHex: string;

      if (isGray) {
        frameBgHex = '#9aa1ab';
        frameMat = new THREE.MeshStandardMaterial({
          color: '#9aa1ab',
          roughness: 0.82,
          metalness: 0.05,
        });
      } else if (frameStyle.isWood) {
        const woodTex = createWoodTexture(wood.hex, wood.grainHex);
        disposableTextures.push(woodTex);
        frameBgHex = wood.hex;
        frameMat = new THREE.MeshStandardMaterial({
          map: woodTex,
          roughness: 0.62,
          metalness: 0.04,
        });
      } else {
        frameBgHex = frameStyle.solidHex ?? '#1e2022';
        frameMat = new THREE.MeshStandardMaterial({
          color: frameBgHex,
          roughness: frameStyle.id === 'matte-white' ? 0.56 : 0.44,
          metalness: 0.08,
        });
      }
      disposableMaterials.push(frameMat);

      const iw = frame.innerWidthMm;
      const ih = frame.innerHeightMm;
      const b = isGray ? frame.borderMm * 0.72 : frame.borderMm * frameStyle.borderScale;
      const baseDepth = Math.max(
        frame.depthMm,
        settings.baseThicknessMm + settings.maxReliefHeightMm + 4
      );
      const depth = isGray ? baseDepth * 0.92 : baseDepth * frameStyle.depthScale;
      const hasEngraving = !isGray && settings.engravingStyle !== 'none';
      const bottomRailExtra = hasEngraving ? 18 : 0;

      const backingGeom = new THREE.BoxGeometry(
        iw + b * 1.4,
        ih + b * 1.4 + bottomRailExtra,
        3
      );
      backingGeom.translate(0, -bottomRailExtra / 2, -1.6);
      disposableGeometries.push(backingGeom);
      const backingMesh = new THREE.Mesh(backingGeom, frameMat);
      backingMesh.receiveShadow = true;
      zUpGroup.add(backingMesh);

      const topGeom = new THREE.BoxGeometry(iw + b * 2, b, depth);
      topGeom.translate(0, ih / 2 + b / 2, depth / 2 - 2);
      disposableGeometries.push(topGeom);
      const topMesh = new THREE.Mesh(topGeom, frameMat);
      topMesh.castShadow = true;
      topMesh.receiveShadow = true;
      zUpGroup.add(topMesh);

      const bottomRailH = b + bottomRailExtra;
      const botGeom = new THREE.BoxGeometry(iw + b * 2, bottomRailH, depth);
      botGeom.translate(0, -(ih / 2 + bottomRailH / 2), depth / 2 - 2);
      disposableGeometries.push(botGeom);
      const botMesh = new THREE.Mesh(botGeom, frameMat);
      botMesh.castShadow = true;
      botMesh.receiveShadow = true;
      zUpGroup.add(botMesh);

      const leftGeom = new THREE.BoxGeometry(b, ih, depth);
      leftGeom.translate(-(iw / 2 + b / 2), 0, depth / 2 - 2);
      disposableGeometries.push(leftGeom);
      const leftMesh = new THREE.Mesh(leftGeom, frameMat);
      leftMesh.castShadow = true;
      leftMesh.receiveShadow = true;
      zUpGroup.add(leftMesh);

      const rightGeom = new THREE.BoxGeometry(b, ih, depth);
      rightGeom.translate(iw / 2 + b / 2, 0, depth / 2 - 2);
      disposableGeometries.push(rightGeom);
      const rightMesh = new THREE.Mesh(rightGeom, frameMat);
      rightMesh.castShadow = true;
      rightMesh.receiveShadow = true;
      zUpGroup.add(rightMesh);

      if (hasEngraving) {
        const isBrass = settings.engravingStyle === 'plaque-brass';
        const isWoodPlaque = settings.engravingStyle === 'plaque-wood';
        const plaqueBg = isWoodPlaque
          ? new THREE.Color(frameBgHex).getHSL({ h: 0, s: 0, l: 0 }).l < 0.35
            ? '#d9c09c'
            : '#4a3220'
          : frameBgHex;
        const plaqueTex = createPlaqueTexture(
          settings.plaqueTitle,
          settings.plaqueSubtitle,
          plaqueBg,
          settings.engravingFont,
          isBrass
        );
        disposableTextures.push(plaqueTex);
        const plaqueMat = new THREE.MeshStandardMaterial({
          map: plaqueTex,
          roughness: isBrass ? 0.28 : 0.65,
          metalness: isBrass ? 0.68 : 0.04,
        });
        disposableMaterials.push(plaqueMat);

        if (isBrass || isWoodPlaque) {
          const plaquePlateGeom = new THREE.BoxGeometry(iw * 0.72, Math.max(18, bottomRailH * 0.68), 1.4);
          plaquePlateGeom.translate(0, -(ih / 2 + bottomRailH / 2), depth - 1.3);
          disposableGeometries.push(plaquePlateGeom);
          const plaqueMesh = new THREE.Mesh(plaquePlateGeom, plaqueMat);
          plaqueMesh.castShadow = true;
          zUpGroup.add(plaqueMesh);
        } else {
          const plaqueGeom = new THREE.PlaneGeometry(iw * 0.9, bottomRailH * 0.72);
          plaqueGeom.translate(0, -(ih / 2 + bottomRailH / 2), depth - 1.85);
          disposableGeometries.push(plaqueGeom);
          const plaqueMesh = new THREE.Mesh(plaqueGeom, plaqueMat);
          zUpGroup.add(plaqueMesh);
        }
      }
    }

    requestRenderRef.current();

    return () => {
      disposableMaterials.forEach((m) => m.dispose());
      disposableTextures.forEach((tx) => tx.dispose());
      disposableGeometries.forEach((g) => g.dispose());
    };
  }, [frame, wood, material, settings, previewModel, framePreviewMode]);

  const resetCamera = () => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const dist = Math.max(frame.outerWidthMm, frame.outerHeightMm) * 0.0145;
    cam.position.set(0, dist * 0.9, dist * 1.05);
    ctrl.target.set(0, 0, 0);
    ctrl.update();
    requestRenderRef.current();
  };

  const stats = previewModel?.stats ?? null;

  return (
    <div className={`panel-card preview-card ${allowFullscreen && isFullscreen ? 'is-fullscreen' : ''}`}>
      <div className="panel-header">
        <h3 className="panel-title">
          <Box size={18} />
          <span>{t.step2Title}</span>
        </h3>
        <div className="preview-toolbar">
          {canAdminExport && onToggleMapProvider && (
            <button
              type="button"
              className={`tool-chip ${(settings.mapProvider ?? 'hybrid') !== 'overpass' ? 'active' : ''}`}
              onClick={onToggleMapProvider}
              title="Cycle map data provider: Hybrid (Overture + OSM), Overture only, or live OSM Overpass"
            >
              <span>
                {(settings.mapProvider ?? 'hybrid') === 'hybrid'
                  ? 'Overture+OSM'
                  : settings.mapProvider === 'overture'
                    ? 'Overture'
                    : 'OSM'}
              </span>
            </button>
          )}
          <button
            type="button"
            className={`tool-chip ${settings.colorStyle === 'natural' ? 'active' : ''}`}
            onClick={onToggleColorStyle}
          >
            <Palette size={14} />
            <span>{t.naturalColorsToggle}</span>
          </button>
          <button
            type="button"
            className={`tool-chip ${settings.showFrame ? 'active' : ''}`}
            onClick={onToggleFrame}
          >
            <Eye size={14} />
            <span>{t.showFrame}</span>
          </button>
          <button
            type="button"
            className={`tool-chip ${settings.wireframe ? 'active' : ''}`}
            onClick={onToggleWireframe}
          >
            <Grid3x3 size={14} />
            <span>{t.wireframe}</span>
          </button>
          <button
            type="button"
            className="tool-chip"
            onClick={resetCamera}
            title="Reset 3D view"
          >
            <RotateCcw size={14} />
          </button>
          {allowFullscreen && (
            <button
              type="button"
              className={`tool-chip ${isFullscreen ? 'active' : ''}`}
              onClick={() => setIsFullscreen((v) => !v)}
              title={isFullscreen ? t.fullscreenExit : t.fullscreenEnter}
            >
              {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              <span>{isFullscreen ? t.fullscreenExit : t.fullscreenEnter}</span>
            </button>
          )}
        </div>
      </div>

      {errorMessage && (
        <div className="preview-error-banner">
          <AlertTriangle size={15} />
          <span>{errorMessage}</span>
        </div>
      )}

      {previewModel?.isFallback && (
        <div className="fallback-banner">
          <AlertTriangle size={15} />
          <span>{t.fallbackNotice}</span>
        </div>
      )}

      <div className="three-viewport" ref={mountRef}>
        {framePreviewMode === 'gray' && (
          <div className="gray-frame-notice">{t.grayFrameBadge}</div>
        )}
        {showZoomHint && (
          <div className="zoom-gesture-toast" role="status">
            {t.zoomGestureHint}
          </div>
        )}
        {isLoading && (
          <div className="viewport-loading-overlay">
            <Loader2 size={20} className="spin" />
            <span>{t.previewLoading}</span>
          </div>
        )}
        {!isLoading && !previewModel && (
          <div className="viewport-empty-overlay">
            <strong>{t.previewEmptyTitle}</strong>
            <span>{t.previewEmptyDesc}</span>
          </div>
        )}
      </div>
      <p className="preview-caption-hint">{t.previewHint}</p>

      {canAdminExport && onAdminExport && (
        <div className="admin-export-strip">
          <div className="admin-export-row">
            <span className="admin-export-label">
              <Download size={14} />
              <span>{t.adminQuickExportLabel}</span>
            </span>
            <div className="admin-export-btns">
              {onCheckPrintability && (
                <button
                  type="button"
                  className="tool-chip active"
                  disabled={checkingPrintability || Boolean(exportingFormat)}
                  onClick={onCheckPrintability}
                >
                  {checkingPrintability ? (
                    <Loader2 size={13} className="spin" />
                  ) : (
                    <ShieldCheck size={13} />
                  )}
                  <span>{t.printCheckBtn}</span>
                </button>
              )}
              {onToggleMarkerMount && (
                <button
                  type="button"
                  className={`tool-chip ${(settings.markerMount ?? 'socket') === 'socket' ? 'active' : ''}`}
                  onClick={onToggleMarkerMount}
                  title={t.markerMountHint}
                >
                  <span>
                    {(settings.markerMount ?? 'socket') === 'socket'
                      ? `${t.markerMountSocket} (Ø${getMarkerSocketSpec(frame).pegDiameterMm.toFixed(1)})`
                      : t.markerMountRaised}
                  </span>
                </button>
              )}
              {(['3mf', 'x2d-layers', 'stl', 'pins-stl', 'json'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  className={`tool-chip ${fmt === '3mf' || fmt === 'x2d-layers' ? 'active' : ''}`}
                  disabled={
                    Boolean(exportingFormat) ||
                    (fmt === 'pins-stl' && settings.markers.length === 0)
                  }
                  onClick={() => onAdminExport(fmt)}
                >
                  {exportingFormat === fmt ? (
                    <Loader2 size={13} className="spin" />
                  ) : (
                    <Download size={13} />
                  )}
                  <span>
                    {fmt === '3mf'
                      ? t.exportP3cBtn
                      : fmt === 'x2d-layers'
                        ? t.exportX2dBtn
                        : fmt === 'pins-stl'
                          ? t.pinsStlBtn
                          : fmt.toUpperCase()}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {printabilityReport && (
            <div
              className={`printability-summary ${
                printabilityReport.isSupportFreeNonBridge ? 'ok' : 'warn'
              }`}
            >
              <span className="printability-status">
                {printabilityReport.isSupportFreeNonBridge ? (
                  <CheckCircle2 size={14} />
                ) : (
                  <AlertTriangle size={14} />
                )}
                <strong>
                  {printabilityReport.isSupportFreeNonBridge
                    ? printabilityReport.hasBridgeSpansOverCutout
                      ? t.printCheckBridgesOnly
                      : t.printCheckSupportFree
                    : t.printCheckOverhangsFound.replace(
                        '{count}',
                        String(printabilityReport.nonBridgeOverhangTriangles)
                      )}
                </strong>
              </span>
              <span className="printability-meta">
                Z: {printabilityReport.minZMm.toFixed(2)}–
                {printabilityReport.maxZMm.toFixed(2)} mm ·{' '}
                {printabilityReport.totalTriangles.toLocaleString('en-US')} tris ·{' '}
                {t.printCheckNonBridgeCount}:{' '}
                {printabilityReport.nonBridgeOverhangTriangles}
                {printabilityReport.hasBridgeSpansOverCutout
                  ? ` · ${t.printCheckBridgeCount}: ${printabilityReport.bridgeOverhangTriangles}`
                  : ''}
              </span>
            </div>
          )}
        </div>
      )}

      {canAdminExport && stats && (
        <div className="model-stats-grid">
          <div className="stat-box">
            <span className="stat-label">{t.statsPrintSize}</span>
            <strong>
              {frame.innerWidthMm} × {frame.innerHeightMm} mm
            </strong>
          </div>
          <div className="stat-box">
            <span className="stat-label">{t.statsTriangles}</span>
            <strong>{stats.previewTriangles.toLocaleString('en-US')}</strong>
          </div>
          {stats.minElevM !== undefined && stats.maxElevM !== undefined ? (
            <div className="stat-box">
              <span className="stat-label">{t.statsElevation}</span>
              <strong>
                {Math.round(stats.minElevM)}m – {Math.round(stats.maxElevM)}m
              </strong>
            </div>
          ) : (
            <div className="stat-box">
              <span className="stat-label">{t.statsCityObjects}</span>
              <strong>
                {stats.buildingCount} / {stats.roadCount}
              </strong>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
