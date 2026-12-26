import { useCallback, useState } from "react";

/** Unsplash closed this service. Older sample people still point to it, and it never answers. */
const CLOSED_SERVICE = "https://source.unsplash.com/";

/** Tells when a picture can't be shown, so something else can take its place. */
export const usePicture = (src?: string | null) => {
  const [broken, setBroken] = useState<string>();
  const onError = useCallback(() => setBroken(src ?? undefined), [src]);

  // A picture from the server's HTML can fail before React listens for errors.
  const ref = useCallback(
    (img: HTMLImageElement | null) => {
      if (img?.complete && !img.naturalWidth) onError();
    },
    [onError]
  );

  return {
    works: !!src && src !== broken && !src.startsWith(CLOSED_SERVICE),
    picture: { ref, onError },
  };
};
