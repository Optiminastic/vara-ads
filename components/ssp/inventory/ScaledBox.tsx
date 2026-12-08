interface ScaledBoxProps {
  width: number
  height: number
  /** Largest space the box may take on screen. */
  max: { width: number; height: number }
  children: React.ReactNode
}

/** Shows a fixed-size element shrunk to fit, keeping its real proportions. */
export function ScaledBox({ width, height, max, children }: ScaledBoxProps): React.JSX.Element {
  const scale = Math.min(1, max.width / width, max.height / height)
  return (
    <div className="relative" style={{ width: width * scale, height: height * scale }}>
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{ transform: `scale(${scale})` }}
      >
        {children}
      </div>
    </div>
  )
}
