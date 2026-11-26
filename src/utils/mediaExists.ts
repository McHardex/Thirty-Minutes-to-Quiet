import { getStaticFiles } from "remotion";

/** True when a public/ relative path is present (Studio / calculateMetadata safe). */
export const publicMediaExists = (relativePath: string): boolean => {
  const cleaned = relativePath.replace(/^\//, "");
  return getStaticFiles().some((file) => file.name === cleaned);
};
