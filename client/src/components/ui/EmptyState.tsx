interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
}

export function EmptyState({ title, description, icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      {icon && (
        <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center mb-3 text-slate-400">
          {icon}
        </div>
      )}
      <p className="text-sm font-medium text-[var(--color-text)]">{title}</p>
      {description && (
        <p className="text-sm text-[var(--color-muted)] mt-1 max-w-xs">{description}</p>
      )}
    </div>
  );
}
