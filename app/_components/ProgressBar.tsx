export default function ProgressBar({ percentage }: { percentage: number }) {
  return (
    <div className="mt-2 w-full">
      <div className="w-full bg-[#D9DFE0] h-[8px] rounded-full">
        <div className="bg-[#00272C] h-[6px] rounded-full" style={{ width: `${percentage}%` }}></div>
      </div>
      <p className="text-xs text-right mt-[2px] text-gray-500">{percentage}% Sold</p>
    </div>
  );
}
