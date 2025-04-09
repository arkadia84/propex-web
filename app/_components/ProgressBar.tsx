export default function ProgressBar({ percentage }: { percentage: number }) {
  return (
    <>
      <div className="w-full bg-gray-200 h-[6px] rounded-full mt-3">
        <div className="bg-blue-500 h-[6px] rounded-full" style={{ width: `${percentage}%` }}></div>
      </div>
      <p className="text-xs text-right mt-[2px] text-gray-500">{percentage}% Sold</p>
    </>
  );
}
