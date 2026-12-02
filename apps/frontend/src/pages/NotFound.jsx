import React from 'react'
import { ActionButton } from '../components/ui/ReferenceComponents'
import '../styles/not-found.css'

export default function NotFound() {
  return (
    <main className="not-found">
      <div className="not-found__inner">
        <p className="not-found__code" aria-hidden="true">404</p>
        <h1 className="not-found__title">THIS BITE GOT AWAY</h1>
        <p className="not-found__body">
          The page you are looking for has been eaten, moved or never existed.
          Let us get you back to the good stuff.
        </p>
        <div className="not-found__btns">
          <ActionButton href="/" variant="red">BACK HOME</ActionButton>
          <ActionButton href="/menu" variant="outline">VIEW MENU</ActionButton>
        </div>
      </div>
    </main>
  )
}
