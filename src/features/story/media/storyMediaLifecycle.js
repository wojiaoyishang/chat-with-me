/** Release pending downloads and playback owned by a departing Story surface. */
export function releaseStoryMedia(resources) {
    for (const resource of resources) {
        try {
            if (resource.tagName === 'IMG') {
                resource.removeAttribute('srcset');
                // Replace the request explicitly. Removing src alone can leave
                // a queued image request alive after Chromium frees a socket.
                resource.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
                continue;
            }
            resource.pause();
            resource.removeAttribute('src');
            resource.removeAttribute('poster');
            for (const source of resource.querySelectorAll('source')) source.removeAttribute('src');
            resource.load();
        } catch {
            // A detached player must not prevent releasing the remaining resources.
        }
    }
}
