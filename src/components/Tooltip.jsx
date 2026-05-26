import { useState } from 'react'

export default function Tooltip({ text, children }) {
  const [show, setShow] = useState(false)
  return (
    <span
      className="tooltip-container"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
      style={{ cursor: 'help' }}
    >
      {children}
      {show && <span className="tooltip-box">{text}</span>}
    </span>
  )
}
