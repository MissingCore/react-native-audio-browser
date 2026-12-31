import { nativeBrowser } from '../native'
import { NativeUpdatedValue } from '../utils/NativeUpdatedValue'

// MARK: - Types

export type MediaCallbackEvent = {
  /** What triggered the event. */
  controller: string
  /** Did this get emitted from `onCustomCommand` or `onMediaButtonEvent`. */
  source: string
  /** `SessionCommand.commandCode` or `KeyEvent.keyCode` */
  code: number | null
  /** `SessionCommand.customAction` or `KeyEvent.action` */
  action: string | null

  intent: string | null
}

// MARK: - Event Callbacks

export const onMediaCallbackEvent = NativeUpdatedValue.emitterize<MediaCallbackEvent>(
  (cb) => (nativeBrowser.onMediaCallbackEvent = cb)
)
