import * as React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from './cn';

const chatBubbleVariants = cva(
  'rounded-2xl px-5 py-3 shadow-md transition-all hover:shadow-lg break-words',
  {
    variants: {
      variant: {
        own: 'bg-gradient-to-br from-primary to-primary/80 text-primary-foreground rounded-br-none',
        other: 'bg-gradient-to-br from-card to-muted text-card-foreground border border-border rounded-bl-none',
      },
      surface: {
        default: '',
        glass: 'backdrop-blur-sm bg-white/10 dark:bg-white/5 border-white/20 dark:border-white/10',
        elevated: 'shadow-lg',
        subtle: 'shadow-none',
      },
    },
    defaultVariants: {
      variant: 'other',
      surface: 'default',
    },
  }
);

const ChatBubble = React.forwardRef(
  ({ className, variant, surface, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(chatBubbleVariants({ variant, surface, className }))}
        {...props}
      >
        <p className="text-sm leading-relaxed font-medium">{children}</p>
      </div>
    );
  }
);

ChatBubble.displayName = 'ChatBubble';

export { ChatBubble, chatBubbleVariants };
