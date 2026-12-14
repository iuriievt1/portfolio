import { ImageIcon, Move } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";

import { Glass } from "@/components/glass";
import type { Frame } from "@/domain/camera";
import { describeZoom, type CameraMove } from "@/domain/camera-motion";
import type { Photo } from "@/domain/photo";
import type { VideoFormat } from "@/domain/video";
import { useElementSize } from "@/hooks/use-element-size";
import { formatDimensions } from "@/lib/format";

import { EndFrame } from "./end-frame";
import { FrameGuides } from "./frame-guides";
import { PhotoReplace } from "./photo-replace";
import { ScenePins, type ScenePin } from "./scene-pins";
import { Shot, Stage, stageSizes } from "./stage";
import { useFrameGestures } from "./use-frame-gestures";

type PhotoStageProps = {
  photo: Photo;
  format: VideoFormat;
  move: CameraMove;
  pins: readonly ScenePin[];
  activeLabel: string | null;
  onActiveLabelChange: (phrase: string | null) => void;
  onAim: (end: Frame) => void;
  className?: string;
};

export function PhotoStage({
  photo,
  format,
  move,
  pins,
  activeLabel,
  onActiveLabelChange,
  onAim,
  className,
}: PhotoStageProps) {
  const shotRef = useRef<HTMLDivElement>(null);
  const shotSize = useElementSize(shotRef);
  const { isDragging, handlers } = useFrameGestures(shotRef, move.end, onAim);

  return (
    <Stage className={className}>
      <Shot ref={shotRef} format={format} {...handlers}>
        <Image
          src={photo.url}
          alt={photo.name}
          fill
          sizes={stageSizes()}
          loading="eager"
          draggable={false}
          className="object-cover"
        />
        <EndFrame
          frame={move.end}
          zoom={describeZoom(move)}
          shotHeight={shotSize?.height}
          isDragging={isDragging}
          onChange={onAim}
        />
        <FrameGuides move={move} />
        <ScenePins
          pins={pins}
          shotWidth={shotSize?.width}
          activeLabel={activeLabel}
          onActiveLabelChange={onActiveLabelChange}
        />
      </Shot>
      <div className="absolute inset-x-3.5 top-3.5 flex items-start justify-between gap-2 max-lg:hidden">
        <Glass className="min-w-0">
          <ImageIcon aria-hidden size={14} className="flex-none" />
          <span className="truncate">{photo.name}</span>
          <span className="text-white/60">
            {formatDimensions(photo.width, photo.height)}
          </span>
        </Glass>
        <PhotoReplace />
      </div>
      <Glass className="pointer-events-none absolute bottom-3.5 left-1/2 -translate-x-1/2 max-lg:hidden">
        <Move aria-hidden size={14} />
        Drag the frame to aim the camera
        <span className="text-white/60">· scroll to zoom</span>
      </Glass>
    </Stage>
  );
}
