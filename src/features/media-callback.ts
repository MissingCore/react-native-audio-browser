import { nativeBrowser } from '../native'
import { NativeUpdatedValue } from '../utils/NativeUpdatedValue'

// MARK: - Types

export type MediaCallbackEventSource = "onCustomCommand" | "onMediaButtonEvent"

/** What `onCustomCommand` or `onMediaButtonEvent` recieves in `MediaSession.Callback`. */
export type MediaCallbackEvent = {
  /** Where the event originated from. */
  source: MediaCallbackEventSource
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
