"use client";

/* Renders the hero's number plate once with the builder's real 3D scene (off screen) and hands back a PNG,
   so the car and the close-up show true finishes without a live 3D view in the hero. */
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect } from "react";
import * as THREE from "three";
import type { FinishId, PlateColour } from "./Plate";
import { fitDistance } from "./plate-builder/lib/fitDistance";
import { layoutPlates } from "./plate-builder/lib/plateLayout";
import type { PlateStyle } from "./plate-builder/lib/types";
import { PlateScene } from "./plate-builder/scene/PlateScene";

const STYLE: Record<FinishId, PlateStyle> = {
  printed: "2D",
  "3d-gel": "3D",
  "4d-acrylic": "4D",
  "5d-4d-gel": "4D + Gel (5D)",
  bevel: "Bevel/Retro",
  ghost: "Ghost",
};
const WIDTH = 2000; /* sharp enough for the zoomed close-up */
const FOV = 30;
/* the font, face texture and reflections arrive asynchronously: take the picture again as they settle,
   and keep trying on slow loads. A picture without lettering is never used. */
const SHOTS = [250, 800, 2000, 4000, 6000, 9000, 13000, 18000, 25000];

/* true when the picture has black characters on it (a blank face is only white or yellow) */
function hasLettering(source: HTMLCanvasElement) {
  const probe = document.createElement("canvas");
  probe.width = 120;
  probe.height = 26;
  const ctx = probe.getContext("2d", { willReadFrequently: true });
  if (!ctx) return true;
  ctx.drawImage(source, 0, 0, probe.width, probe.height);
  const px = ctx.getImageData(0, 0, probe.width, probe.height).data;
  let dark = 0;
  for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 200 && px[i] < 110 && px[i + 1] < 110) dark++;
  return dark > probe.width * probe.height * 0.04;
}

function Snapshot({ id, amount, onImage }: { id: string; amount: "front" | "rear"; onImage: (id: string, url: string) => void }) {
  const { gl, scene, invalidate } = useThree();

  useEffect(() => {
    const timers = SHOTS.map((ms) =>
      window.setTimeout(() => {
        const layout = layoutPlates(amount, "8", "8");
        const height = Math.round(WIDTH * (layout.h / layout.w));
        const camera = new THREE.PerspectiveCamera(FOV, WIDTH / height, 0.1, 100);
        camera.position.set(0, 0, fitDistance(layout.w, layout.h, FOV, WIDTH / height, 1));
        camera.lookAt(0, 0, 0);
        const hidden: THREE.Object3D[] = [];
        scene.traverse((o) => {
          if (o.userData.exportHide && o.visible) {
            o.visible = false;
            hidden.push(o);
          }
        });
        gl.setPixelRatio(1);
        gl.setSize(WIDTH, height, false);
        gl.render(scene, camera);
        if (hasLettering(gl.domElement)) onImage(id, gl.domElement.toDataURL("image/png")); /* PNG keeps transparency in every browser */
        hidden.forEach((o) => (o.visible = true));
        invalidate();
      }, ms),
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [id, amount, gl, scene, invalidate, onImage]);

  return null;
}

export default function HeroPlateRender({
  id,
  reg,
  finish,
  colour,
  onImage,
}: {
  id: string;
  reg: string;
  finish: FinishId;
  colour: PlateColour;
  onImage: (id: string, url: string) => void;
}) {
  const amount = colour === "yellow" ? "rear" : "front";
  return (
    <div aria-hidden="true" style={{ position: "fixed", left: -9999, top: 0, width: 600, height: 128, pointerEvents: "none" }}>
      <Canvas
        shadows="percentage"
        frameloop="demand"
        dpr={1}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
        camera={{ fov: FOV }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
        }}
      >
        <PlateScene
          interactive={false}
          config={{ regNumber: reg, plateAmount: amount, frontSize: "8", rearSize: "8", plateStyle: STYLE[finish], legality: "legal", badge: "none", border: false }}
        />
        <Snapshot id={id} amount={amount} onImage={onImage} />
      </Canvas>
    </div>
  );
}
