import * as React from "react";
import { cn } from "@/lib/utils";

/* Crosshair component for corner/edge intersections */
interface CrosshairProps extends React.HTMLAttributes<HTMLSpanElement> {
  position: 'tl' | 'tr' | 'bl' | 'br' | 'ml' | 'mr' | 'mt' | 'mb';
}

const Crosshair = ({ position, className, ...props }: CrosshairProps) => {
  const positionClasses = {
    tl: '-top-[5px] -left-[5px]',
    tr: '-top-[5px] -right-[5px]',
    bl: '-bottom-[5px] -left-[5px]',
    br: '-bottom-[5px] -right-[5px]',
    ml: 'top-1/2 -left-[5px] -translate-y-1/2',
    mr: 'top-1/2 -right-[5px] -translate-y-1/2',
    mt: '-top-[5px] left-1/2 -translate-x-1/2',
    mb: '-bottom-[5px] left-1/2 -translate-x-1/2',
  };

  return (
    <span
      className={cn(
        "absolute w-[10px] h-[10px] pointer-events-none z-10",
        positionClasses[position],
        className
      )}
      aria-hidden="true"
      {...props}
    >
      {/* Horizontal line */}
      <span className="absolute top-1/2 left-0 w-full h-px bg-[hsl(var(--crosshair-color))] -translate-y-1/2" />
      {/* Vertical line */}
      <span className="absolute left-1/2 top-0 h-full w-px bg-[hsl(var(--crosshair-color))] -translate-x-1/2" />
    </span>
  );
};
Crosshair.displayName = "Crosshair";

/* Section with dashed borders and optional crosshairs */
interface SectionProps extends React.HTMLAttributes<HTMLDivElement> {
  borderTop?: boolean;
  borderBottom?: boolean;
  borderLeft?: boolean;
  borderRight?: boolean;
  crosshairs?: Array<'tl' | 'tr' | 'bl' | 'br' | 'ml' | 'mr' | 'mt' | 'mb'>;
}

const Section = React.forwardRef<HTMLDivElement, SectionProps>(
  (
    {
      className,
      borderTop = false,
      borderBottom = false,
      borderLeft = false,
      borderRight = false,
      crosshairs = [],
      children,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={cn(
          "relative",
          borderTop && "border-t border-dashed border-[hsl(var(--grid-color-strong))]",
          borderBottom && "border-b border-dashed border-[hsl(var(--grid-color-strong))]",
          borderLeft && "border-l border-dashed border-[hsl(var(--grid-color-strong))]",
          borderRight && "border-r border-dashed border-[hsl(var(--grid-color-strong))]",
          className
        )}
        {...props}
      >
        {crosshairs.map((position) => (
          <Crosshair key={position} position={position} />
        ))}
        {children}
      </div>
    );
  }
);
Section.displayName = "Section";

/* Section Header */
interface SectionHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  icon?: React.ReactNode;
}

const SectionHeader = React.forwardRef<HTMLDivElement, SectionHeaderProps>(
  ({ className, title, description, icon, ...props }, ref) => (
    <div ref={ref} className={cn("mb-6", className)} {...props}>
      <div className="flex items-center gap-2">
        {icon && <span className="text-primary">{icon}</span>}
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      </div>
      {description && (
        <p className="text-sm text-muted-foreground mt-1">{description}</p>
      )}
    </div>
  )
);
SectionHeader.displayName = "SectionHeader";

/* Grid layout for sections */
interface SectionGridProps extends React.HTMLAttributes<HTMLDivElement> {
  cols?: 1 | 2 | 3 | 4;
}

const SectionGrid = React.forwardRef<HTMLDivElement, SectionGridProps>(
  ({ className, cols = 3, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "grid relative",
        cols === 1 && "grid-cols-1",
        cols === 2 && "grid-cols-1 md:grid-cols-2",
        cols === 3 && "grid-cols-1 md:grid-cols-3",
        cols === 4 && "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
);
SectionGrid.displayName = "SectionGrid";

/* Grid item with optional borders and crosshairs */
interface SectionGridItemProps extends React.HTMLAttributes<HTMLDivElement> {
  borderRight?: boolean;
  borderBottom?: boolean;
  crosshairs?: Array<'tl' | 'tr' | 'bl' | 'br' | 'ml' | 'mr' | 'mt' | 'mb'>;
}

const SectionGridItem = React.forwardRef<HTMLDivElement, SectionGridItemProps>(
  ({ className, borderRight, borderBottom, crosshairs = [], children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "relative p-6",
        borderRight && "border-r border-dashed border-[hsl(var(--grid-color-strong))]",
        borderBottom && "border-b border-dashed border-[hsl(var(--grid-color-strong))]",
        className
      )}
      {...props}
    >
      {crosshairs.map((position) => (
        <Crosshair key={position} position={position} />
      ))}
      {children}
    </div>
  )
);
SectionGridItem.displayName = "SectionGridItem";

/* Section content wrapper */
const SectionContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("py-6", className)} {...props} />
));
SectionContent.displayName = "SectionContent";

/* Grid background wrapper */
interface GridBackgroundProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'grid' | 'dots' | 'grid-small';
  fade?: boolean;
}

const GridBackground = React.forwardRef<HTMLDivElement, GridBackgroundProps>(
  ({ className, variant = 'grid', fade = false, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "relative",
        variant === 'grid' && "bg-grid",
        variant === 'dots' && "bg-dots",
        variant === 'grid-small' && "bg-grid-small",
        fade && "bg-grid-fade",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
);
GridBackground.displayName = "GridBackground";

export {
  Section,
  SectionHeader,
  SectionGrid,
  SectionGridItem,
  SectionContent,
  GridBackground,
  Crosshair,
};
