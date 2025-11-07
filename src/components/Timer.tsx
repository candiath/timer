import { useState, useEffect } from 'react';
import { differenceInSeconds } from 'date-fns';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Button } from '@/components/ui/button';
import { DateTimePicker } from './DateTimePicker';

export function Timer() {
  const [startTime, setStartTime] = useLocalStorage<string | null>('abstinenceStartTime', null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showCustomDate, setShowCustomDate] = useState(false);
  const [customDateTime, setCustomDateTime] = useState<Date | undefined>(new Date());

  // Read start time from URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const startParam = params.get('start');
    
    if (startParam) {
      try {
        const decodedStart = decodeURIComponent(startParam);
        const startDate = new Date(decodedStart);
        
        // Validate the date
        if (!isNaN(startDate.getTime())) {
          setStartTime(startDate.toISOString());
        }
      } catch (error) {
        console.error('Invalid start time in URL:', error);
      }
    }
  }, [setStartTime]);

  // Update URL when start time changes
  useEffect(() => {
    if (startTime) {
      const url = new URL(window.location.href);
      url.searchParams.set('start', encodeURIComponent(startTime));
      window.history.replaceState({}, '', url.toString());
    } else {
      const url = new URL(window.location.href);
      url.searchParams.delete('start');
      window.history.replaceState({}, '', url.toString());
    }
  }, [startTime]);

  // Update current time every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Calculate elapsed time
  const getElapsedTime = () => {
    if (!startTime) return { days: 0, hours: 0, minutes: 0, seconds: 0, totalSeconds: 0 };

    const start = new Date(startTime);
    const totalSeconds = differenceInSeconds(currentTime, start);

    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return { days, hours, minutes, seconds, totalSeconds };
  };

  // Calculate percentage of current day completed
  const getDayProgress = () => {
    const elapsed = getElapsedTime();
    const secondsIntoCurrentDay = elapsed.totalSeconds % 86400;
    return (secondsIntoCurrentDay / 86400) * 100;
  };

  const handleStart = () => {
    setStartTime(new Date().toISOString());
    setShowCustomDate(false);
  };

  const handleCustomStart = () => {
    if (!customDateTime) {
      alert('Please select a date and time');
      return;
    }
    
    if (customDateTime > new Date()) {
      alert('Start time cannot be in the future');
      return;
    }
    
    setStartTime(customDateTime.toISOString());
    setShowCustomDate(false);
    setCustomDateTime(new Date());
  };

  const handleReset = () => {
    setStartTime(null);
    setShowCustomDate(false);
    setCustomDateTime(new Date());
    
    // Immediately remove query parameter
    const url = new URL(window.location.href);
    url.searchParams.delete('start');
    window.history.replaceState({}, '', url.toString());
  };

  const toggleCustomDate = () => {
    setShowCustomDate(!showCustomDate);
    if (!showCustomDate) {
      setCustomDateTime(new Date());
    }
  };

  const elapsed = getElapsedTime();
  const dayProgress = getDayProgress();
  const isRunning = startTime !== null;

  // SVG circle properties
  const size = 280;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (dayProgress / 100) * circumference;

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-950">
      <div className="bg-neutral-900 rounded-2xl shadow-lg border border-neutral-800 p-8 md:p-12 max-w-lg w-full">
        <h1 className="text-3xl md:text-4xl font-bold text-center mb-2 text-neutral-100">
          Abstinence Timer
        </h1>
        <p className="text-center text-neutral-400 mb-8 text-sm">
          Track your progress, one day at a time
        </p>

        {/* Circular Progress with Day Counter */}
        <div className="flex justify-center mb-8">
          <div className="relative" style={{ width: size, height: size }}>
            {/* Background Circle */}
            <svg className="transform -rotate-90" width={size} height={size}>
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke="currentColor"
                strokeWidth={strokeWidth}
                fill="none"
                className="text-neutral-800"
              />
              {/* Progress Circle */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke="currentColor"
                strokeWidth={strokeWidth}
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                strokeLinecap="round"
                className="text-neutral-100 transition-all duration-1000 ease-linear"
              />
            </svg>
            
            {/* Day Counter in Center */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-7xl font-bold text-neutral-100 mb-2">
                {elapsed.days}
              </div>
              <div className="text-xl text-neutral-400 font-medium mb-3">
                {elapsed.days === 1 ? 'Day' : 'Days'}
              </div>
              <div className="text-3xl font-semibold text-neutral-300 tabular-nums">
                {elapsed.hours.toString().padStart(2, '0')}:
                {elapsed.minutes.toString().padStart(2, '0')}:
                {elapsed.seconds.toString().padStart(2, '0')}
              </div>
              <div className="text-xs text-neutral-500 mt-2">
                {dayProgress.toFixed(1)}% of day {elapsed.days + 1}
              </div>
            </div>
          </div>
        </div>

        {/* Milestone Progress */}
        {isRunning && (
          <div className="mb-6 p-4 bg-neutral-800 rounded-lg border border-neutral-700">
            <div className="text-xs text-neutral-500 mb-2 text-center">Milestones</div>
            <div className="flex justify-between text-center gap-2">
              <div className={`flex-1 ${elapsed.days >= 1 ? 'text-neutral-100' : 'text-neutral-600'}`}>
                <div className="font-bold text-lg">{elapsed.days >= 1 ? '✓' : '1'}</div>
                <div className="text-xs">Day</div>
              </div>
              <div className={`flex-1 ${elapsed.days >= 7 ? 'text-neutral-100' : 'text-neutral-600'}`}>
                <div className="font-bold text-lg">{elapsed.days >= 7 ? '✓' : '7'}</div>
                <div className="text-xs">Week</div>
              </div>
              <div className={`flex-1 ${elapsed.days >= 30 ? 'text-neutral-100' : 'text-neutral-600'}`}>
                <div className="font-bold text-lg">{elapsed.days >= 30 ? '✓' : '30'}</div>
                <div className="text-xs">Month</div>
              </div>
              <div className={`flex-1 ${elapsed.days >= 90 ? 'text-neutral-100' : 'text-neutral-600'}`}>
                <div className="font-bold text-lg">{elapsed.days >= 90 ? '✓' : '90'}</div>
                <div className="text-xs">Quarter</div>
              </div>
              <div className={`flex-1 ${elapsed.days >= 365 ? 'text-neutral-100' : 'text-neutral-600'}`}>
                <div className="font-bold text-lg">{elapsed.days >= 365 ? '✓' : '365'}</div>
                <div className="text-xs">Year</div>
              </div>
            </div>
          </div>
        )}

        {startTime && (
          <div className="text-center mb-6">
            <div className="text-sm text-neutral-500 mb-2">
              Started: {new Date(startTime).toLocaleString('en-US', {
                dateStyle: 'medium',
                timeStyle: 'short'
              })}
            </div>
            <Button
              onClick={() => {
                const url = window.location.href;
                navigator.clipboard.writeText(url).then(() => {
                  alert('Link copied to clipboard! Share it to preserve the start time.');
                });
              }}
              className="text-xs bg-neutral-800 hover:bg-neutral-700 text-neutral-300 px-4 py-2"
              variant="outline"
            >
              📋 Copy Shareable Link
            </Button>
          </div>
        )}

        {!isRunning && (
          <>
            <div className="flex gap-3 mb-4">
              <Button
                onClick={handleStart}
                className="flex-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-900 py-6 text-lg font-semibold"
              >
                Start Now
              </Button>
              <Button
                onClick={toggleCustomDate}
                className="flex-1 bg-neutral-700 hover:bg-neutral-600 text-neutral-100 py-6 text-lg font-semibold"
                variant="default"
              >
                Custom Date
              </Button>
            </div>

            {showCustomDate && (
              <div className="mt-4 p-4 bg-neutral-800 rounded-lg border border-neutral-700 space-y-3">
                <DateTimePicker
                  date={customDateTime}
                  setDate={setCustomDateTime}
                  maxDate={new Date()}
                />
                <div className="flex gap-2 mt-4">
                  <Button
                    onClick={handleCustomStart}
                    className="flex-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-900"
                  >
                    Confirm
                  </Button>
                  <Button
                    onClick={toggleCustomDate}
                    className="flex-1 bg-neutral-700 hover:bg-neutral-600 text-neutral-100"
                    variant="secondary"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </>
        )}

        {isRunning && (
          <>
            <Button
              onClick={handleReset}
              className="w-full bg-neutral-100 hover:bg-neutral-200 text-neutral-900 py-6 text-lg font-semibold"
              variant="default"
            >
              Reset Timer
            </Button>
            <div className="mt-6 p-4 bg-neutral-800 rounded-lg border border-neutral-700">
              <p className="text-sm text-center text-neutral-300">
                Keep going strong. Every moment counts towards your goal.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
