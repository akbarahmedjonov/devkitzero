import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

const Slider = forwardRef(({ className, ...props }, ref) => {
  return (
    <input
      type="range"
      className={cn(
        'w-full h-2 appearance-none cursor-pointer rounded-full bg-secondary accent-primary outline-none',
        '[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:shadow',
        '[&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-primary [&::-moz-range-thumb]:border-0',
        className,
      )}
      ref={ref}
      {...props}
    />
  )
})
Slider.displayName = 'Slider'

export { Slider }
