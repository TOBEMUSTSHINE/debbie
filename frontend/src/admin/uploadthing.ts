import { generateReactHelpers } from "@uploadthing/react";

const url = import.meta.env.VITE_UPLOADTHING_URL || "/api/uploadthing";

export const { useUploadThing } = generateReactHelpers({
  url,
});
