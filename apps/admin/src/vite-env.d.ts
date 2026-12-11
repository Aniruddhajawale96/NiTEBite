/// <reference types="vite/client" />

declare module 'virtual:tailwind.css' {}

interface HTMLDialogElement {
  closedBy?: 'any' | 'closerequest' | 'none'
}

namespace React {
  interface DialogHTMLAttributes<T> extends HTMLAttributes<T> {
    closedby?: 'any' | 'closerequest' | 'none'
  }
}
