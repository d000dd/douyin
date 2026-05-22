import type { ChangeEvent } from 'react'

interface ImageUploadProps {
  label: string
  value?: string
  onChange: (value: string | undefined) => void
  hint?: string
  className?: string
}

export function ImageUpload({ label, value, onChange, hint, className }: ImageUploadProps) {
  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result
      if (typeof result === 'string') {
        onChange(result)
      }
    }
    reader.readAsDataURL(file)
  }

  return (
    <label className={['upload-block', className].filter(Boolean).join(' ')}>
      <span>{label}</span>
      {hint && <span className="muted upload-hint">{hint}</span>}
      <input type="file" accept="image/*" onChange={handleFile} />
      {value && (
        <div className="upload-preview">
          <img src={value} alt={label} />
          <button type="button" className="secondary" onClick={() => onChange(undefined)}>
            移除
          </button>
        </div>
      )}
    </label>
  )
}
