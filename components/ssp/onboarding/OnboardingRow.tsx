interface OnboardingRowProps {
  label: string
  htmlFor?: string
  children: React.ReactNode
}

/** One labelled row of the onboarding card: label on the left, inputs on the right. */
export function OnboardingRow({ label, htmlFor, children }: OnboardingRowProps): React.JSX.Element {
  return (
    <div className="grid gap-3 border-b border-[rgba(55,50,47,0.08)] px-5 py-5 sm:grid-cols-[180px_1fr] sm:gap-6 sm:px-6">
      {htmlFor ? (
        <label htmlFor={htmlFor} className="text-[13px] font-medium text-[#37322F] sm:pt-2">
          {label}
        </label>
      ) : (
        <p className="text-[13px] font-medium text-[#37322F] sm:pt-0.5">{label}</p>
      )}
      <div className="min-w-0">{children}</div>
    </div>
  )
}
