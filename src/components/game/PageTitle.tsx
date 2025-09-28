import type { ReactNode, ElementType } from 'react';

interface PageTitleProps {
  title: string;
  subtitle?: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
}

export function PageTitle({ title, subtitle, icon, actions }: PageTitleProps) {
  return (
    <div className="mb-8 md:mb-12">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          {icon && <div className="text-primary">{icon}</div>}
          <h1 className="font-headline text-3xl md:text-4xl font-bold text-foreground">{title}</h1>
        </div>
        {actions && <div>{actions}</div>}
      </div>
      {subtitle && <div className="mt-2 text-lg text-muted-foreground">{subtitle}</div>}
    </div>
  );
}
