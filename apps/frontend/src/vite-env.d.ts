/// <reference types="vite/client" />

declare module 'virtual:tailwind.css' {}

namespace React {
  interface ImgHTMLAttributes<T> extends HTMLAttributes<T> {
    fetchPriority?: 'high' | 'low' | 'auto'
  }
}
