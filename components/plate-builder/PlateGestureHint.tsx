'use client';
import { Hand } from 'lucide-react';

export function PlateGestureHint() {
  return (
    <p className="bld-hint" role="note">
      <Hand size={16} aria-hidden="true" /> Drag to rotate &middot; scroll or pinch to zoom
    </p>
  );
}
