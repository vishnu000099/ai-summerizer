import { ButtonHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'
import { Loader2 } from 'lucide-react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost'
    isLoading?: boolean
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant = 'primary', isLoading, children, ...props }, ref) => {
    const variants = {
        primary: 'bg-neon-blue text-black hover:bg-neon-blue/80 shadow-neon-blue border-transparent',
        secondary: 'bg-neon-purple text-white hover:bg-neon-purple/80 shadow-neon-purple border-transparent',
        outline: 'border-neon-blue text-neon-blue hover:bg-neon-blue/10 shadow-none',
        ghost: 'bg-transparent text-white hover:bg-white/10 shadow-none border-transparent',
    }

    return (
        <button
            ref={ref}
            className={cn(
                'inline-flex items-center justify-center rounded-lg px-4 py-2 font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed border',
                variants[variant],
                className
            )}
            disabled={isLoading || props.disabled}
            {...props}
        >
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {children}
        </button>
    )
})
Button.displayName = 'Button'

export { Button }
