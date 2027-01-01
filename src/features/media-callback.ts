import { nativeBrowser } from '../native'
import { NativeUpdatedValue } from '../utils/NativeUpdatedValue'

// MARK: - Types

/** What `onCustomCommand` or `onMediaButtonEvent` recieves in `MediaSession.Callback`. */
export type MediaCallbackEvent = {
  /** Epoch time when the event was called. */
  atTime: number
  /**
   * Where the event originated from.
   *
   * Outputs: "onCustomCommand" | "onMediaButtonEvent"
   */
  source: string
  /** What triggered the event. */
  controller: string

  /** `SessionCommand.commandCode` or `KeyEvent.keyCode` */
  code?: number
  /** `SessionCommand.customAction` or `KeyEvent.action` */
  action?: string

  intent?: string
}

// MARK: - Event Callbacks

/**
 * Emits the {@link MediaCallbackEvent} each time `onCustomCommand` or `onMediaButtonEvent`
 * gets called in `MediaSessionCallback.kt`. Subscribe with `onMediaCallbackEvent.addListener(cb)`,
 * which returns an unsubscribe function.
 */
export const onMediaCallbackEvent = NativeUpdatedValue.emitterize<MediaCallbackEvent>(
  (cb) => (nativeBrowser.onMediaCallbackEvent = cb)
)
