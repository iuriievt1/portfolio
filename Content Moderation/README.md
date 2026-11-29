# Content Moderation

A service that screens uploaded and generated images and videos before they are published. Each frame is scored by self-hosted models, anything uncertain goes to a human review queue, and an outage of the moderation provider holds media instead of publishing it.

Python, FastAPI, SQLAlchemy, PostgreSQL, Redis, PyTorch and Hugging Face models, React and TypeScript, Docker Compose.

## How it works

1. `POST /media/upload` stores a JPG, PNG or MP4 and queues a screening job. Generation prompts are checked first and refused with `422` before anything is stored.
2. A worker samples one frame per second and sends the frames to the model service.
3. The decision engine blocks, holds or publishes the item:
   - a prohibited label ≥ 0.8 blocks it;
   - 0.5–0.8 holds it for a human;
   - explicit content is allowed only in verified workspaces;
   - a frame without a score always holds the item.
4. Admins approve or reject held items on the review page.

Models, all pinned revisions on CPU:
- explicit: [Falconsai NSFW](https://huggingface.co/Falconsai/nsfw_image_detection)
- age, on [YuNet](https://huggingface.co/opencv/face_detection_yunet) face crops: [dima806](https://huggingface.co/dima806/facial_age_image_detection)
- self-harm and minors without a visible face: [LAION CLIP](https://huggingface.co/laion/CLIP-ViT-B-32-laion2B-s34B-b79K) zero-shot

The service also accepts JSON test documents scored by a metered paid API. For those, frames are grouped into shots, and only one frame per shot is paid for.

## Reliability

- **Queue.** The job queue lives in Postgres. Jobs are claimed with `FOR UPDATE SKIP LOCKED`, hold leases with a heartbeat, and are capped per workspace, so a burst from one workspace doesn't starve the others.
- **One paid call per item.** A unique index on live provider calls and a stable idempotency key keep each item to a single paid scoring. After a worker crash, the job is retried with the same key: 2 requests, 1 billed.
- **Retries.** Each failure type has its own retry limit: timeout 2, 429 5 (waits for `Retry-After`), 5xx 3, malformed 0.
- **Circuit breaker.** A breaker in Redis stops calls to a failing provider. Items held during an outage are screened again automatically after recovery.
- **Callbacks.** Async results arrive through HMAC-signed callbacks. A callback that arrives before the request is recorded gets `503` and is resent.
- **Database guard.** A database constraint rejects `published` unless every frame is covered by a score or a human reviewed the item.

## Results

A workload of 200 one-minute videos and 60 images, with the provider down for 20 s, was run against a deliberately broken first version and against the final one:

| | Broken version | Final version |
| --- | --- | --- |
| Published without screening | 16 | 0 |
| Explicit videos published in an unverified workspace | 50 | 0 |
| Provider requests per upload (5xx outage) | 3.11 | 1.03 |

- Labelled sample set: 66 of 66 decisions correct; $0.63 spent instead of $7.41 for sending every frame.
- Real files: a landscape photo is published, a portrait is held for review, and a 10 s MP4 is published with all 10 frames scored.

Logs and reports are in [docs/evidence](docs/evidence). Provider prices and coverage are compared in [docs/provider-research.md](docs/provider-research.md).

## Run

```bash
docker compose up --build    # first build downloads ~1.3 GB of model weights
```

- API: `:8000` (`/docs`)
- Review page: `:3000/?user=admin_v&workspace=ws_verified`
- Paid API mock: `:8001`
- Model service: `:8002`

Make targets: `make test` · `make samples` · `make workload OUTAGE=timeout|error` · `make real-files-demo` · `make crash-demo`

## Layout

| Folder | Contents |
| --- | --- |
| `backend` | API, worker, migrations, scripts, tests |
| `model-service` | self-hosted image models |
| `mock-provider` | metered paid API stand-in |
| `frontend` | review page |
| `infra` | compose file, Dockerfiles, nginx config, demo script |
