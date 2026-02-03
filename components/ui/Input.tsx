import { InputHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> { }

const Input = forwardRef<HTMLInputElement, InputProps>(({ className, ...props }, ref) => {
    return (
        <input
            ref={ref}
            className={cn(
                'flex h-10 w-full rounded-md border border-white/20 bg-dark-surface px-3 py-2 text-sm text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-neon-blue focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50',
                className
            )}
            {...props}
        />
    )
})
Input.displayName = 'Input'

export { Input }
