import * as React from "react";
import { cn } from "@/lib/utils";

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    glass?: boolean;
    hover?: boolean;
    gradient?: boolean;
    gradientBorder?: boolean;
  }
>(
  (
    { className, glass = false, hover = false, gradient = false, gradientBorder = false, ...props },
    ref
  ) => (
    <div
      ref={ref}
      className={cn(
        "rounded-2xl",
        // Base styles
        gradient
          ? "bg-gradient-to-br from-white via-white to-slate-50"
          : "bg-white",
        // Glass effect
        glass && "glass-card",
        // Border
        gradientBorder
          ? "border-2 border-transparent bg-clip-padding p-[2px]"
          : "border border-slate-200/60",
        // Shadow
        "shadow-soft",
        // Hover effects
        hover && "card-hover cursor-pointer",
        // Gradient border inner
        gradientBorder && "relative before:absolute before:inset-0 before:rounded-2xl before:bg-gradient-to-r before:from-blue-500 before:via-purple-500 before:to-pink-500 before:-z-10",
        className
      )}
      {...props}
    />
  )
);
Card.displayName = "Card";

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-6", className)}
    {...props}
  />
));
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      "text-lg font-semibold leading-none tracking-tight text-slate-900",
      className
    )}
    {...props}
  />
));
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm text-slate-500 leading-relaxed", className)}
    {...props}
  />
));
CardDescription.displayName = "CardDescription";

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
));
CardContent.displayName = "CardContent";

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center p-6 pt-0", className)}
    {...props}
  />
));
CardFooter.displayName = "CardFooter";

// New: Card with icon header
const CardIconHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    icon: React.ReactNode;
    iconBgClass?: string;
    iconClass?: string;
  }
>(({ className, icon, iconBgClass, iconClass, children, ...props }, ref) => (
  <div ref={ref} className={cn("flex items-start gap-4 p-6", className)} {...props}>
    <div
      className={cn(
        "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
        iconBgClass || "bg-gradient-to-br from-blue-500 to-indigo-600"
      )}
    >
      <span className={cn("h-6 w-6 text-white", iconClass)}>{icon}</span>
    </div>
    <div className="flex-1 min-w-0">{children}</div>
  </div>
));
CardIconHeader.displayName = "CardIconHeader";

// New: Stats Card
const StatsCard = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    value: string | number;
    label: string;
    trend?: { value: number; isPositive: boolean };
    icon: React.ReactNode;
    color?: "blue" | "green" | "purple" | "orange" | "pink" | "cyan";
  }
>(({ className, value, label, trend, icon, color = "blue", ...props }, ref) => {
  const colorMap = {
    blue: "from-blue-500 to-indigo-600",
    green: "from-emerald-500 to-green-600",
    purple: "from-purple-500 to-violet-600",
    orange: "from-orange-500 to-amber-600",
    pink: "from-pink-500 to-rose-600",
    cyan: "from-cyan-500 to-sky-600",
  };

  return (
    <Card
      ref={ref}
      hover
      className={cn("overflow-hidden", className)}
      {...props}
    >
      <div className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">{label}</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
            {trend && (
              <div className="mt-2 flex items-center gap-1">
                <span
                  className={cn(
                    "text-xs font-medium",
                    trend.isPositive ? "text-emerald-600" : "text-red-600"
                  )}
                >
                  {trend.isPositive ? "↑" : "↓"} {Math.abs(trend.value)}%
                </span>
                <span className="text-xs text-slate-400">vs last month</span>
              </div>
            )}
          </div>
          <div
            className={cn(
              "flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br shadow-lg",
              colorMap[color]
            )}
          >
            <span className="text-white">{icon}</span>
          </div>
        </div>
      </div>
    </Card>
  );
});
StatsCard.displayName = "StatsCard";

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardDescription,
  CardContent,
  CardIconHeader,
  StatsCard,
};
