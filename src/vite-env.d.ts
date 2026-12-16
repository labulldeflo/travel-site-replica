/// <reference types="vite/client" />

// vite-imagetools support
declare module '*&imagetools' {
  const src: string;
  export default src;
}

// TypeScript ambient module patterns allow only one wildcard.
// Match the exact query suffixes used by the responsive hero images.
declare module '*.jpg?w=800&format=webp&quality=78' {
  const src: string;
  export default src;
}

declare module '*.jpg?w=1600&format=webp&quality=78' {
  const src: string;
  export default src;
}
