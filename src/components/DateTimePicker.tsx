import { useState } from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface DateTimePickerProps {
  date: Date | undefined;
  setDate: (date: Date | undefined) => void;
  maxDate?: Date;
}

export function DateTimePicker({ date, setDate, maxDate }: DateTimePickerProps) {
  const [time, setTime] = useState<string>(
    date ? format(date, "HH:mm") : format(new Date(), "HH:mm")
  );

  const handleDateSelect = (selectedDate: Date | undefined) => {
    if (selectedDate) {
      // Preserve the time when selecting a new date
      const [hours, minutes] = time.split(":");
      selectedDate.setHours(parseInt(hours), parseInt(minutes));
      setDate(selectedDate);
    } else {
      setDate(undefined);
    }
  };

  const handleTimeChange = (newTime: string) => {
    setTime(newTime);
    if (date) {
      const [hours, minutes] = newTime.split(":");
      const newDate = new Date(date);
      newDate.setHours(parseInt(hours), parseInt(minutes));
      setDate(newDate);
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-sm font-medium text-neutral-300 mb-2">
          Start Date
        </label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant={"outline"}
              className={cn(
                "w-full justify-start text-left font-normal bg-neutral-900 border-neutral-700 text-neutral-100 hover:bg-neutral-800 hover:text-neutral-100",
                !date && "text-neutral-500"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {date ? format(date, "PPP") : <span>Pick a date</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 bg-neutral-900 border-neutral-700">
            <Calendar
              mode="single"
              selected={date}
              onSelect={handleDateSelect}
              disabled={(date) =>
                maxDate ? date > maxDate : date > new Date()
              }
              initialFocus
              className="bg-neutral-900 text-neutral-100"
            />
          </PopoverContent>
        </Popover>
      </div>

      <div>
        <label className="block text-sm font-medium text-neutral-300 mb-2">
          Start Time
        </label>
        <input
          type="time"
          value={time}
          onChange={(e) => handleTimeChange(e.target.value)}
          className="w-full px-3 py-2 bg-neutral-900 border border-neutral-700 text-neutral-100 rounded-md focus:outline-none focus:ring-2 focus:ring-neutral-100"
        />
      </div>
    </div>
  );
}
