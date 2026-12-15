import { useRef, type ReactNode } from 'react'

export function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return <label className="field"><span className="field-label">{label}{hint && <small>{hint}</small>}</span>{children}</label>
}

export function NumberField({ label, value, onChange, placeholder }: {
  label: string
  value: number | null
  onChange: (n: number | null) => void
  placeholder?: string
}) {
  return (
    <Field label={label}>
      <input
        inputMode="numeric"
        value={value ?? ''}
        placeholder={placeholder}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, '').slice(0, 10)
          onChange(digits ? Number(digits) : null)
        }}
      />
    </Field>
  )
}

export function FileButton({ accept, multiple, onFiles, children, className = 'btn', disabled }: {
  accept: string
  multiple?: boolean
  onFiles: (files: File[]) => void
  children: ReactNode
  className?: string
  disabled?: boolean
}) {
  const ref = useRef<HTMLInputElement>(null)
  return (
    <>
      <button type="button" className={className} disabled={disabled} onClick={() => ref.current!.click()}>{children}</button>
      <input
        ref={ref}
        type="file"
        hidden
        accept={accept}
        multiple={multiple}
        onChange={(e) => {
          onFiles([...(e.target.files ?? [])])
          e.target.value = ''
        }}
      />
    </>
  )
}
