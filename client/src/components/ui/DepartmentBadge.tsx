'use client';

const DEPT_CONFIG: Record<string, { bg: string; text: string; border: string; dot: string }> = {
    General: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', dot: 'bg-blue-500' },
    Cardiology: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', dot: 'bg-red-500' },
    Orthopedics: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-500' },
    ENT: { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200', dot: 'bg-teal-500' },
};

interface DepartmentBadgeProps {
    department: string;
    size?: 'sm' | 'md' | 'lg';
}

export function DepartmentBadge({ department, size = 'sm' }: DepartmentBadgeProps) {
    const config = DEPT_CONFIG[department] || DEPT_CONFIG['General'];
    const sizeClass = size === 'lg' ? 'px-4 py-1.5 text-sm font-bold' : size === 'md' ? 'px-3 py-1 text-xs font-bold' : 'px-2.5 py-0.5 text-xs font-semibold';

    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full border ${config.bg} ${config.text} ${config.border} ${sizeClass}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
            {department}
        </span>
    );
}

export function getDeptColor(department: string) {
    return DEPT_CONFIG[department] || DEPT_CONFIG['General'];
}
