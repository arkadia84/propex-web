import { cn } from "@/app/_libs/utils";


interface StatusBadgeTransactionProps {
    status: number;
}

export function StatusBadgeTransaction({ status }: StatusBadgeTransactionProps) {
    const getStatusConfig = (status: number) => {
        switch (status) {
            case 1:
                return {
                    label: 'PENDING',
                    className: 'bg-amber-100 text-amber-700',
                };
            case 2:
                return {
                    label: 'PENDING WAITING FOR ADMIN',
                    className: 'bg-[#F6FFDC] text-[#454D10]',
                };
            case 3:
                    return {
                        label: 'REJECTED',
                        className: 'bg-red-50 text-red-700',
                    };
            case 4:
                return {
                    label: 'DONE',
                    className: 'bg-[#CCFFD0] text-[#006609]',
                };
            default:
                return {
                    label: 'UNKNOWN',
                    className: 'bg-gray-100 text-gray-700',
                };
        }
    };

    const config = getStatusConfig(status);

    return (
        <div
            className={cn(
                "px-3 py-1 text-xs font-semibold rounded-full",
                config.className
            )}
        >
            {config.label}
        </div>
    );
}