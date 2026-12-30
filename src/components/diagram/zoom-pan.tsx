"use client";

import * as React from "react";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import { Button } from "@/components/ui/button";

type ZoomPanProps = {
  children: React.ReactNode;
  ariaLabel: string;
};

type Controls = {
  zoomIn: () => void;
  zoomOut: () => void;
  resetTransform: () => void;
};

export function ZoomPan({ children, ariaLabel }: ZoomPanProps) {
  const controlsRef = React.useRef<Controls | null>(null);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => controlsRef.current?.zoomIn()}>
          Perbesar
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => controlsRef.current?.zoomOut()}>
          Perkecil
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => controlsRef.current?.resetTransform()}>
          Atur ulang
        </Button>
      </div>
      <div
        role="region"
        aria-label={ariaLabel}
        tabIndex={0}
        className="overflow-hidden rounded-lg border border-border bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <TransformWrapper
          ref={(instance) => {
            controlsRef.current = instance ? (instance as unknown as Controls) : null;
          }}
          minScale={0.5}
          maxScale={3}
          wheel={{ step: 0.15 }}
          panning={{ disabled: false }}
        >
          <TransformComponent wrapperStyle={{ width: "100%", minHeight: "240px" }} contentStyle={{ padding: "1rem" }}>
            {children}
          </TransformComponent>
        </TransformWrapper>
      </div>
    </div>
  );
}
