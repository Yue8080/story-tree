export default function Rating({ value, onChange, disabled }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(star => (
        <button
          key={star}
          onClick={() => !disabled && onChange(star)}
          disabled={disabled}
          className={`text-xl transition-all duration-100 ${
            disabled ? 'cursor-default' : 'cursor-pointer star-btn'
          } ${star <= value ? 'text-gold' : 'text-ink/20 hover:text-gold/40'}`}
        >
          ★
        </button>
      ))}
      {value > 0 && (
        <span className="ml-2 text-sm text-gold self-center">
          {value} 星
        </span>
      )}
    </div>
  )
}
