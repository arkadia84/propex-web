"use client";

import React, { useCallback, useEffect, useState, useRef } from 'react';

interface RangeSliderProps {
  min: number;
  max: number;
  step: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
}

const RangeSlider: React.FC<RangeSliderProps> = ({
  min,
  max,
  step,
  value,
  onChange,
}) => {
  const [dragging, setDragging] = useState<'min' | 'max' | null>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const [bubblePosition, setBubblePosition] = useState({ left: 0, right: 0 });

  const getPercentage = useCallback(
    (value: number) => ((value - min) / (max - min)) * 100,
    [min, max]
  );

  const updateBubblePositions = useCallback(() => {
    if (!sliderRef.current) return;

    const sliderWidth = sliderRef.current.offsetWidth;
    const leftPosition = (getPercentage(value[0]) / 100) * sliderWidth;
    const rightPosition = (getPercentage(value[1]) / 100) * sliderWidth;

    setBubblePosition({
      left: leftPosition,
      right: rightPosition,
    });
  }, [value, getPercentage]);

  useEffect(() => {
    updateBubblePositions();
    window.addEventListener('resize', updateBubblePositions);
    return () => window.removeEventListener('resize', updateBubblePositions);
  }, [updateBubblePositions]);

  const handleMouseDown = (type: 'min' | 'max') => {
    setDragging(type);
  };

  const handleTouchStart = (type: 'min' | 'max') => {
    setDragging(type);
  };

  const handleMouseUp = () => {
    setDragging(null);
  };

  // Unified handler for mouse and touch
  const handleMove = useCallback(
    (event: MouseEvent | TouchEvent) => {
      if (!dragging || !sliderRef.current) return;

      const slider = sliderRef.current;
      const rect = slider.getBoundingClientRect();
      let clientX: number;
      if ('touches' in event) {
        if (event.touches.length === 0) return;
        clientX = event.touches[0].clientX;
      } else {
        clientX = event.clientX;
      }
      const percentage = Math.min(
        Math.max((clientX - rect.left) / rect.width, 0),
        1
      );
      const newValue = Math.round((percentage * (max - min) + min) / step) * step;

      let newValues: [number, number];
      if (dragging === 'min') {
        newValues = [Math.min(newValue, value[1] - step), value[1]];
      } else {
        newValues = [value[0], Math.max(newValue, value[0] + step)];
      }

      onChange(newValues);
    },
    [dragging, max, min, onChange, step, value]
  );

  useEffect(() => {
    if (dragging) {
      window.addEventListener('mousemove', handleMove as EventListener);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleMove as EventListener);
      window.addEventListener('touchend', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMove as EventListener);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleMove as EventListener);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [dragging, handleMove]);

  return (
    <div className="relative pt-5 pb-8 px-2" ref={sliderRef}>
      {/* Track background */}
      <div className="absolute h-2 w-full bg-gray-200 rounded-full" />

      {/* Active track */}
      <div
        className="absolute h-2 bg-[#00272C] rounded-full"
        style={{
          left: `${getPercentage(value[0])}%`,
          right: `${100 - getPercentage(value[1])}%`,
        }}
      />

      {/* Minimum thumb */}
      <div
        className="absolute w-4 h-4 bg-white border-2 border-[#00272C] rounded-full cursor-pointer -mt-1.5"
        style={{ left: `${getPercentage(value[0])}%` }}
        onMouseDown={() => handleMouseDown('min')}
        onTouchStart={() => handleTouchStart('min')}
      />

      {/* Maximum thumb */}
      <div
        className="absolute w-4 h-4 bg-white border-2 border-[#00272C] rounded-full cursor-pointer -mt-1.5"
        style={{ left: `${getPercentage(value[1])}%` }}
        onMouseDown={() => handleMouseDown('max')}
        onTouchStart={() => handleTouchStart('max')}
      />

      {/* Value bubbles */}
      <div
        className="absolute -top-5 transform -translate-x-[40%] bg-gray-100 rounded-full px-2 py-1 text-sm"
        style={{ left: bubblePosition.left }}
      >
        {value[0].toLocaleString()}
      </div>
      <div
        className="absolute -top-5 transform -translate-x-[40%] bg-gray-100 rounded-full px-2 py-1 text-sm"
        style={{ left: bubblePosition.right }}
      >
        {value[1].toLocaleString()}
      </div>
    </div>
  );
};

export default RangeSlider;
