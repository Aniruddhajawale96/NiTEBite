import React from 'react'
import { ActionButton } from '../components/ui/ReferenceComponents'

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-cream px-8 py-[clamp(64px,8vw,112px)] max-[480px]:px-5">
      <div className="flex max-w-[600px] flex-col items-center gap-5 text-center">
        <p
          className="m-0 font-brand text-[clamp(120px,20vw,240px)] font-normal leading-none tracking-[-0.04em] text-nb-red"
          aria-hidden="true"
        >
          404
        </p>
        <h1 className="m-0 font-brand text-[clamp(28px,4vw,52px)] font-normal leading-none tracking-[-0.03em] text-ink uppercase">
          THIS BITE GOT AWAY
        </h1>
        <p className="m-0 max-w-[440px] font-body text-[clamp(16px,1.4vw,20px)] font-light leading-[1.55] text-muted">
          The page you are looking for has been eaten, moved or never existed.
          Let us get you back to the good stuff.
        </p>
        <div className="mt-2 flex w-full flex-col items-center gap-3">
          <ActionButton href="/" variant="red" className="min-w-[220px] justify-center max-[480px]:min-w-[180px]">
            BACK HOME
          </ActionButton>
          <ActionButton href="/menu" variant="outline" className="min-w-[220px] justify-center max-[480px]:min-w-[180px]">
            VIEW MENU
          </ActionButton>
        </div>
      </div>
    </main>
  )
}
