// MARK: - Getters

import { nativeBrowser } from '../../native'

/**
 * Gets the current status of replay gain (enabled or disabled).
 */
export function getReplayGainEnabled(): boolean {
  return nativeBrowser.getReplayGainEnabled()
}

// MARK: - Setters

/**
 * Sets the replay gain status.
 * @param status - Whether replay gain is enabled or disabled.
 */
export function setReplayGainEnabled(enabled: boolean): void {
  nativeBrowser.setReplayGainEnabled(enabled)
}
