import { type DraftPayload, deleteCampaignDraft, saveCampaignDraft } from '@/services/campaignDraft'

const SAVE_DEBOUNCE_MS = 800
const RETRY_MS = 5000

export interface SaveStatus {
  savedAt: number | null
  saving: boolean
  /** The last save failed; it is retried automatically. */
  failed: boolean
}

type Report = (patch: Partial<SaveStatus>) => void

/**
 * Sends wizard drafts to the server (audit #34): debounced while typing, only the
 * newest save updates the status, failures retry, and a pending save can be flushed
 * when the page closes. Discarding waits for any save in flight before deleting, so
 * a late save can't bring the draft back.
 */
export class CampaignDraftSaver {
  private timer: ReturnType<typeof setTimeout> | null = null
  private pending: DraftPayload | null = null
  private inflight: Promise<unknown> = Promise.resolve()
  private seq = 0

  constructor(private readonly report: Report) {}

  schedule(payload: DraftPayload): void {
    this.pending = payload
    this.report({ saving: true })
    this.restartTimer(SAVE_DEBOUNCE_MS)
  }

  /** Sends a waiting save right away, surviving page close. */
  flush(): void {
    if (!this.pending) return
    this.stopTimer()
    void saveCampaignDraft(this.pending, true).catch(() => undefined)
    this.pending = null
  }

  discard(): void {
    this.stopTimer()
    this.pending = null
    this.seq += 1
    void this.inflight
      .catch(() => undefined)
      .then(() => deleteCampaignDraft())
      .catch(() => undefined)
    this.report({ savedAt: null, saving: false, failed: false })
  }

  private restartTimer(ms: number): void {
    this.stopTimer()
    this.timer = setTimeout(() => this.send(), ms)
  }

  private stopTimer(): void {
    if (this.timer) clearTimeout(this.timer)
    this.timer = null
  }

  private send(): void {
    const payload = this.pending
    if (!payload) return
    this.pending = null
    this.seq += 1
    const id = this.seq
    this.inflight = saveCampaignDraft(payload).then(
      savedAt => {
        if (id === this.seq) this.report({ savedAt, saving: this.pending !== null, failed: false })
      },
      () => {
        if (id !== this.seq) return
        this.report({ saving: false, failed: true })
        // Retry this save unless a newer one is already queued.
        if (this.pending) return
        this.pending = payload
        this.restartTimer(RETRY_MS)
      },
    )
  }
}
