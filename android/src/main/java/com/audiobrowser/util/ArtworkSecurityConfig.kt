package com.audiobrowser.util

import android.content.Context
import android.net.Uri
import timber.log.Timber
import java.io.File

/**
 * Holds configuration for artwork file roots and enforces security policies.
 *
 * The JS side can pass `content://`, `file://` or plain file paths as allowed roots.
 * This helper attempts to resolve them to canonical filesystem paths.
 *
 * Security model:
 * - If `artworkParentPaths` is configured: Files must be directly under one of the
 *   specified parent paths (not in subfolders). Paths are resolved to canonicalize
 *   escaping sequences (e.g., "..").
 * - If `artworkParentPaths` is unspecified or empty: No file paths are allowed.
 */
object ArtworkSecurityConfig {
  @Volatile private var allowedCanonicalRoots: List<String> = emptyList()

  fun setAllowedContentRoots(ctx: Context, roots: List<String>?) {
    if (roots == null) {
      allowedCanonicalRoots = emptyList()
      return
    }

    val canonicalPaths = mutableListOf<String>()

    for (root in roots) {
      try {
        val uri = Uri.parse(root)
        val scheme = uri.scheme?.lowercase() ?: ""

        when (scheme) {
          "file" -> {
            val f = File(uri.path ?: continue)
            canonicalPaths.add(f.canonicalPath)
          }
          "content" -> {
            // If the content URI includes a `src` query parameter that is a file:// URI,
            // extract it and resolve to a filesystem path. Otherwise we cannot resolve
            // the content provider's internal path here and will ignore the entry.
            val src = uri.getQueryParameter("src")
            if (src != null && src.startsWith("file://")) {
              val f = File(Uri.parse(src).path ?: continue)
              canonicalPaths.add(f.canonicalPath)
            } else {
              Timber.w("ArtworkSecurityConfig: content root $root cannot be resolved to a file path; ignoring")
            }
          }
          else -> {
            // Treat as plain filesystem path
            val f = File(root)
            if (f.exists()) {
              canonicalPaths.add(f.canonicalPath)
            } else {
              // attempt to canonicalize even if doesn't exist to normalize path strings
              try {
                canonicalPaths.add(f.canonicalPath)
              } catch (e: Exception) {
                Timber.w(e, "ArtworkSecurityConfig: failed to canonicalize path $root")
              }
            }
          }
        }
      } catch (e: Exception) {
        Timber.w(e, "ArtworkSecurityConfig: failed to parse allowed root: $root")
      }
    }

    allowedCanonicalRoots = canonicalPaths
    Timber.d("ArtworkSecurityConfig: allowed roots set: %s", allowedCanonicalRoots)
  }

  /**
   * Checks if a file is allowed to be served. If `artworkParentPaths` is configured,
   * the file must be directly under one of those paths (not in a subfolder).
   * Path escaping is resolved before checking (e.g., "..").
   *
   * Always reject if `artworkParentPaths` is unspecified or empty.
   *
   * @param file The file to check
   * @param ctx Android context for accessing default app directories
   * @return true if the file is allowed, false otherwise
   */
  fun isAllowedPath(file: File, ctx: Context): Boolean {
    return try {
      // Always reject if `artworkParentPaths` is unspecified or empty.
      if (allowedCanonicalRoots.isEmpty()) {
        return false
      }

      // Canonicalized to resolve escaping sequences.
      val filePath = file.canonicalPath
      for (root in allowedCanonicalRoots) {
        val fileParent = File(filePath).parent ?: continue
        // Check if file's parent directory is exactly the root (using canonical comparison)
        if (fileParent == root) {
          return true
        }
      }
      return false
    } catch (_: Exception) {
      false
    }
  }
}
