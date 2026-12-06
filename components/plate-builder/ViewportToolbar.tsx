'use client';
import { Camera, Eye, RotateCw, ZoomIn, ZoomOut } from 'lucide-react';
import { cameraRigEvents } from './scene/CameraRig';

const BTN = [
  { title: 'Front View', icon: Eye, run: () => cameraRigEvents.setAngle?.('front') },
  { title: '3D Perspective', icon: Camera, run: () => cameraRigEvents.setAngle?.('angle') },
  { title: 'Zoom In', icon: ZoomIn, run: () => cameraRigEvents.setAngle?.('zoomIn') },
  { title: 'Zoom Out', icon: ZoomOut, run: () => cameraRigEvents.setAngle?.('zoomOut') },
  { title: 'Reset Camera', icon: RotateCw, run: () => cameraRigEvents.reset?.() },
];

export function ViewportToolbar() {
  return (
    <div className="bld-tools" role="toolbar" aria-label="Preview controls">
      {BTN.map(({ title, icon: Icon, run }) => (
        <button key={title} type="button" title={title} aria-label={title} onClick={run} className="bld-tool">
          <Icon size={20} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
