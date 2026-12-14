"use client";

import { Coins, VideoOff } from "lucide-react";
import { useEffect, useEffectEvent, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { ModerationNotice } from "@/components/moderation-notice";
import { Notice } from "@/components/notice";
import { findExampleScene } from "@/content/examples";
import { BLANK_SENTENCE, GENERIC_SCENE } from "@/content/scenes";
import { clampPoint, isSameFrame, type Frame } from "@/domain/camera";
import {
  motionMove,
  movePhrase,
  type CameraMotionId,
  type CameraMove,
} from "@/domain/camera-motion";
import { pathFromMove } from "@/domain/camera-path";
import type { Photo } from "@/domain/photo";
import {
  addClause,
  composePrompt,
  isSameSentence,
  type Scene,
  type Sentence,
} from "@/domain/scene";
import {
  DEFAULT_VIDEO_SETTINGS,
  RENDER_QUALITIES,
  VIDEO_FORMATS,
  isCropped,
  renderEstimate,
  shotCrop,
  toShot,
  type MotionSpeedId,
  type RenderQualityId,
  type VideoFormatId,
  type VideoLength,
} from "@/domain/video";
import {
  focusTake,
  isTakeOf,
  isUnfinished,
  type TakeDraft,
} from "@/domain/take";
import { useCredits } from "@/features/credits/credits-provider";
import { useTakes } from "@/features/takes/takes-provider";
import { generation } from "@/infra/generation";
import {
  formatAspectRatio,
  formatCreditCount,
  formatSeconds,
} from "@/lib/format";
import { findPhrase } from "@/lib/text";

import { CameraChip } from "./camera-chip";
import { CameraMotions } from "./camera-motions";
import { DevelopView } from "./develop-view";
import { KeepStill } from "./keep-still";
import { LaunchButton } from "./launch-button";
import { MotionTimeline } from "./motion-timeline";
import { PhotoStage } from "./photo-stage";
import { QueueStrip } from "./queue-strip";
import { RenderPills } from "./render-pills";
import { RenderSettings } from "./render-settings";
import { ResultView } from "./result-view";
import { SceneAdditions } from "./scene-additions";
import { SectionHeading } from "./section-heading";
import { SentenceEditor, type SentenceEditorHandle } from "./sentence-editor";
import { StudioLayout } from "./studio-layout";

type Refusal = {
  prompt: string;
  realPerson: string;
};

const SENTENCE_PARTS = ["before", "after"] as const;

function sceneFocus(scene: Scene, photo: Photo, format: VideoFormatId) {
  return clampPoint(
    toShot(scene.focus, shotCrop(photo, VIDEO_FORMATS[format])),
  );
}

type StudioView = "edit" | "takes";

type StudioProps = {
  photo: Photo;
};

export function Studio({ photo }: StudioProps) {
  const scene = findExampleScene(photo.url) ?? GENERIC_SCENE;
  const { balance } = useCredits();
  const { takes, enqueue, cancel, dismiss, onReady } = useTakes();
  const editor = useRef<SentenceEditorHandle>(null);
  const queueAnother = useRef<HTMLButtonElement>(null);
  const resultTitle = useRef<HTMLHeadingElement>(null);
  // Set while a take is being checked and queued, so it goes out once.
  const isLaunching = useRef(false);
  const sentenceLabelId = useId();

  // Back on a photo with takes still developing, the studio shows them.
  const [view, setView] = useState<StudioView>(() =>
    takes.some((take) => isTakeOf(take, photo) && isUnfinished(take))
      ? "takes"
      : "edit",
  );

  const [format, setFormat] = useState<VideoFormatId>(
    DEFAULT_VIDEO_SETTINGS.format,
  );
  const [length, setLength] = useState<VideoLength>(
    DEFAULT_VIDEO_SETTINGS.length,
  );
  const [speed, setSpeed] = useState<MotionSpeedId>(
    DEFAULT_VIDEO_SETTINGS.speed,
  );
  const [quality, setQuality] = useState<RenderQualityId>(
    DEFAULT_VIDEO_SETTINGS.quality,
  );
  const [move, setMove] = useState<CameraMove>(() =>
    motionMove(scene.motion, sceneFocus(scene, photo, format)),
  );
  const [sentence, setSentence] = useState<Sentence>(scene.sentence);
  const [kept, setKept] = useState<readonly string[]>(scene.keepStill.kept);
  const [activeLabel, setActiveLabel] = useState<string | null>(null);
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  // A take picked from the queue; otherwise the stage follows the queue.
  const [pickedTakeId, setPickedTakeId] = useState<number | null>(null);

  const videoFormat = VIDEO_FORMATS[format];
  const crop = shotCrop(photo, videoFormat);
  const pins = scene.labels.map((label, index) => ({
    phrase: label.phrase,
    number: index + 1,
    point: toShot(label.point, crop),
  }));
  const prompt = composePrompt(sentence, movePhrase(move));
  const estimate = renderEstimate(quality, length);
  const cropNote = isCropped(crop)
    ? `cropped from ${formatAspectRatio(photo.width, photo.height)}`
    : null;
  const canAfford = estimate.credits <= balance;
  const canRender = generation.canRenderVideo();
  const canGenerate = canRender && canAfford;
  const shownRefusal = refusal?.prompt === prompt ? refusal : null;
  const shownTake =
    takes.find((take) => take.id === pickedTakeId) ?? focusTake(takes);
  const isShowingTake = view === "takes" && shownTake !== undefined;

  function changeFormat(next: VideoFormatId): void {
    setFormat(next);
    if (move.motion) {
      setMove(motionMove(move.motion, sceneFocus(scene, photo, next)));
    }
  }

  function pickMotion(motion: CameraMotionId): void {
    setMove(motionMove(motion, sceneFocus(scene, photo, format)));
  }

  function aim(end: Frame): void {
    if (isSameFrame(end, move.end)) return;
    setMove({ motion: null, start: move.start, end });
  }

  function clear(): void {
    flushSync(() => setSentence(BLANK_SENTENCE));
    editor.current?.focus("start");
  }

  function addToSentence(clause: string): void {
    flushSync(() => setSentence(addClause(sentence, clause)));
    editor.current?.focus("end");
  }

  function editPrompt(realPerson: string): void {
    for (const part of SENTENCE_PARTS) {
      const range = findPhrase(sentence[part], realPerson);
      if (range) {
        editor.current?.select(part, range);
        return;
      }
    }
    editor.current?.focus("end");
  }

  // Checks the prompt before anything is charged, then queues the take.
  async function generate(): Promise<void> {
    if (!canGenerate || isLaunching.current) return;
    isLaunching.current = true;
    try {
      const check = await generation.checkPrompt(prompt);
      if (!check.allowed) {
        setRefusal({ prompt, realPerson: check.realPerson });
        return;
      }
      setRefusal(null);
      const queuedId = enqueue([
        {
          request: {
            photo,
            prompt,
            keepStill: kept,
            move,
            path: pathFromMove(move, length),
            reusedSeconds: 0,
            format,
            speed,
            quality,
          },
          sentence,
          labels: pins.map(({ phrase, number }) => ({ phrase, number })),
          variants: [],
        },
      ]);
      if (queuedId === null) return;
      showTakes(null);
    } finally {
      isLaunching.current = false;
    }
  }

  // A take made from a finished one is shown as it develops.
  function queue(drafts: readonly TakeDraft[]): void {
    const queuedId = enqueue(drafts);
    if (queuedId !== null) showTakes(queuedId);
  }

  // Shows a take, or whichever the queue is on when given none.
  function showTakes(id: number | null): void {
    flushSync(() => {
      setPickedTakeId(id);
      setView("takes");
    });
    focusView();
  }

  // Picks a take to show. Focus stays on the button that picked it, unless
  // the button went with the view it was in.
  function pick(id: number): void {
    flushSync(() => setPickedTakeId(id));
    if (document.activeElement === document.body) focusView();
  }

  function editNext(): void {
    flushSync(() => {
      setPickedTakeId(null);
      setView("edit");
    });
    editor.current?.focus("end");
  }

  // Where focus lands in the view on screen, also when a take that ends or
  // goes takes the focused button with it: the take's title on a result,
  // the panel's action while a take develops, the sentence while editing.
  function focusView(): void {
    if (resultTitle.current) resultTitle.current.focus();
    else if (queueAnother.current) queueAnother.current.focus();
    else editor.current?.focus("end");
  }

  // A take that finishes while it is on screen opens as a result, even
  // when the queue moves on to the next one. Focus left behind in the view
  // it replaced moves to the result.
  const handleReady = useEffectEvent((id: number) => {
    if (!isShowingTake || shownTake.id !== id) return;
    flushSync(() => setPickedTakeId(id));
    if (document.activeElement === document.body) focusView();
  });

  useEffect(() => onReady((id) => handleReady(id)), [onReady]);

  const handleShortcut = useEffectEvent((event: KeyboardEvent) => {
    if (event.key !== "Enter" || !(event.metaKey || event.ctrlKey)) return;
    event.preventDefault();
    if (event.repeat) return;
    if (isShowingTake) editNext();
    else void generate();
  });

  useEffect(() => {
    const controller = new AbortController();
    window.addEventListener("keydown", (event) => handleShortcut(event), {
      signal: controller.signal,
    });
    return () => controller.abort();
  }, []);

  if (isShowingTake) {
    return shownTake.status === "done" ? (
      <ResultView
        take={shownTake}
        takes={takes}
        balance={balance}
        titleRef={resultTitle}
        onShow={pick}
        onQueue={queue}
        onNewTake={editNext}
      />
    ) : (
      <DevelopView
        take={shownTake}
        takes={takes}
        nextCredits={estimate.credits}
        queueAnotherRef={queueAnother}
        onShow={pick}
        onCancel={cancel}
        onDismiss={dismiss}
        onFocusLost={focusView}
        onQueueAnother={editNext}
      />
    );
  }

  return (
    <StudioLayout
      canvas={
        <>
          <PhotoStage
            photo={photo}
            format={videoFormat}
            move={move}
            pins={pins}
            activeLabel={activeLabel}
            onActiveLabelChange={setActiveLabel}
            onAim={aim}
            className="order-1 lg:order-none"
          />
          <CameraMotions
            value={move.motion}
            onChange={pickMotion}
            className="order-3 mt-5 lg:order-none lg:mt-6"
          />
          <MotionTimeline
            photo={photo}
            format={videoFormat}
            move={move}
            length={length}
            speed={speed}
            onSpeedChange={setSpeed}
            className="max-lg:hidden"
          />
        </>
      }
      panel={
        <>
          <section className="order-2 px-5 pt-4.5 lg:order-none lg:p-0">
            <div className="flex items-center justify-between">
              <SectionHeading id={sentenceLabelId}>What happens</SectionHeading>
              <button
                type="button"
                onClick={clear}
                disabled={isSameSentence(sentence, BLANK_SENTENCE)}
                className="text-note text-ink-3 hover:text-ink disabled:opacity-40 max-lg:hidden"
              >
                Clear
              </button>
            </div>
            <SentenceEditor
              ref={editor}
              value={sentence}
              labels={pins}
              activeLabel={activeLabel}
              labelledBy={sentenceLabelId}
              camera={<CameraChip move={move} onPick={pickMotion} />}
              onChange={setSentence}
              onActiveLabelChange={setActiveLabel}
              className="mt-2.5 lg:mt-3.5"
            />
          </section>

          <SceneAdditions
            title={scene.isPrepared ? "Add from your photo" : "Ideas to try"}
            additions={scene.additions}
            prompt={prompt}
            onAdd={addToSentence}
            className="order-4 mt-4 px-5 lg:order-none lg:mt-4.5 lg:px-0"
          />
          <KeepStill
            kept={kept}
            candidates={[...scene.keepStill.kept, ...scene.keepStill.suggested]}
            onKeep={(item) => setKept([...kept, item])}
            onRelease={(item) =>
              setKept(kept.filter((other) => other !== item))
            }
            className="mt-3.5 max-lg:hidden"
          />
          <div aria-hidden className="min-h-6 flex-1 max-lg:hidden" />

          <RenderSettings
            length={length}
            format={format}
            quality={quality}
            cropNote={cropNote}
            onLengthChange={setLength}
            onFormatChange={changeFormat}
            onQualityChange={setQuality}
            className="max-lg:hidden"
          />
          <RenderPills
            length={length}
            format={format}
            quality={quality}
            onLengthChange={setLength}
            onFormatChange={changeFormat}
            onQualityChange={setQuality}
            className="order-5 mt-4.5 px-5 lg:hidden"
          />

          {(shownTake || !canGenerate || shownRefusal) && (
            <div className="order-6 mt-4 flex flex-col gap-3 px-5 lg:order-none lg:mt-3.5 lg:px-0">
              {shownTake && (
                <QueueStrip
                  take={shownTake}
                  waiting={
                    takes.filter(
                      (take) =>
                        take.status === "queued" && take.id !== shownTake.id,
                    ).length
                  }
                  onShow={() => showTakes(null)}
                />
              )}
              {!canRender ? (
                <Notice
                  icon={VideoOff}
                  title="This browser can't render video"
                  variant="inline"
                >
                  Open stills in Chrome, or in Safari with Lockdown Mode off for
                  this site.
                </Notice>
              ) : !canAfford ? (
                <Notice
                  icon={Coins}
                  title="Not enough credits"
                  variant="inline"
                >
                  A {formatSeconds(length)}{" "}
                  {RENDER_QUALITIES[quality].label.toLowerCase()} costs{" "}
                  {formatCreditCount(estimate.credits)}. You have{" "}
                  {formatCreditCount(balance)}.
                </Notice>
              ) : (
                shownRefusal && (
                  <ModerationNotice
                    variant="inline"
                    onEditPrompt={() => editPrompt(shownRefusal.realPerson)}
                  />
                )
              )}
            </div>
          )}
        </>
      }
      action={
        <LaunchButton
          tone="solid"
          label={`Generate ${RENDER_QUALITIES[quality].label.toLowerCase()}`}
          credits={estimate.credits}
          seconds={estimate.seconds}
          disabled={!canGenerate}
          onClick={() => void generate()}
        />
      }
    />
  );
}
