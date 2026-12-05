import { useEffect, useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";

import { convertDateTime, getNow, toMinutes, toTimeString } from "../time";

import type { HomeLocation, TrackedLocation } from "../types";

interface Props {
  hour12: boolean;
  homeLocation: HomeLocation;
  trackedLocations: TrackedLocation[];
}

const SLIDER_STEP = 15; // 15 minutes steps
const SLIDER_MAX = 24 * 60 - SLIDER_STEP; // in minutes, the max is 23:45

const TimeConverter = ({ hour12, homeLocation, trackedLocations }: Props) => {
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [minutes, setMinutes] = useState(0);

  const TICKS = [
    { minutes: 0, label: hour12 ? "12 AM" : "00:00" },
    { minutes: 6 * 60, label: hour12 ? "6 AM" : "06:00" },
    { minutes: 12 * 60, label: hour12 ? "12 PM" : "12:00" },
    { minutes: 18 * 60, label: hour12 ? "6 PM" : "18:00" },
  ];

  const locationOptions = useMemo(() => {
    const tracked = trackedLocations.map((location) => {
      return {
        name: location.name,
        countryFlag: location.countryFlag,
        timezone: location.timezone,
      };
    });

    return [
      {
        name: homeLocation.name,
        countryFlag: homeLocation.countryFlag,
        timezone: homeLocation.timezone,
      },
      ...tracked,
    ];
  }, [trackedLocations, homeLocation]);

  const selectedLocation = locationOptions[selectedIndex] ?? null;
  const selectedTimezone = selectedLocation?.timezone ?? "";

  useEffect(() => {
    const nowInSelectedTimezone = getNow(selectedTimezone);

    setSelectedDate(nowInSelectedTimezone.toFormat("yyyy-MM-dd"));
    setMinutes(nowInSelectedTimezone.hour * 60 + nowInSelectedTimezone.minute);
  }, []);

  const handleTimeChange = (value: string) => {
    const parsed = toMinutes(value);

    if (parsed !== null) {
      setMinutes(parsed);
    }
  };

  const results = useMemo(() => {
    const targetLocations = locationOptions.filter((location, i) => {
      return i !== selectedIndex;
    });

    return targetLocations.map((targetLocation) => {
      const convertedDateTime = convertDateTime(
        selectedDate,
        toTimeString(minutes),
        selectedTimezone,
        targetLocation.timezone,
      );

      if (!convertedDateTime) {
        return null;
      }

      return {
        name: targetLocation.name,
        countryFlag: targetLocation.countryFlag,
        date: convertedDateTime.toFormat("ccc, LLL d"),
        time: convertedDateTime.toFormat(hour12 ? "hh:mm" : "HH:mm"),
        dayPeriod: hour12 ? convertedDateTime.toFormat("a") : "",
      };
    });
  }, [selectedTimezone, minutes, selectedDate]);

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden border-b border-white/10 bg-[#090f24] px-5 pt-2.5 pb-2.5">
      <div className="shrink-0 text-center text-[11px] font-medium tracking-[0.18em] text-blue-200/50 uppercase">
        Time Converter
      </div>

      <div className="mt-2 shrink-0 space-y-2 rounded-2xl border border-white/10 bg-[#0b1022] p-2.5 shadow-inner">
        <div className="flex items-center justify-between text-[11px] font-medium tracking-wider text-blue-200/60 uppercase">
          <span>When it's</span>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              e.target.blur();
            }}
            className="cursor-pointer rounded border border-white/10 bg-[#060812] px-2 py-0.5 font-mono text-[11px] text-blue-200 [color-scheme:dark] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="flex h-9 items-center rounded-xl border border-white/10 bg-[#060812] px-3">
            <input
              type="time"
              value={toTimeString(minutes)}
              onChange={(e) => handleTimeChange(e.target.value)}
              aria-label={`Time in ${selectedLocation?.name ?? "selected location"}`}
              className="w-full cursor-pointer bg-transparent font-mono text-sm font-semibold text-white [color-scheme:dark] focus:outline-none"
            />
          </div>

          <div className="flex h-9 items-center rounded-xl border border-white/10 bg-[#060812] px-3">
            <select
              value={selectedIndex}
              onChange={(e) => setSelectedIndex(Number(e.target.value))}
              className="font-flags w-full cursor-pointer bg-transparent text-sm font-medium text-white/80 [color-scheme:dark] focus:outline-none"
            >
              {locationOptions.map((location, index) => (
                <option key={index} value={index} className="bg-[#0b1022] text-white/80">
                  {location.countryFlag + " " + location.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="px-0.5 pt-1.5">
          <div className="mx=[9px]">
            <input
              type="range"
              min={0}
              max={SLIDER_MAX}
              step={SLIDER_STEP}
              value={Math.min(minutes, SLIDER_MAX)}
              onChange={(e) => setMinutes(Number(e.target.value))}
              aria-label={`Time in ${selectedLocation?.name ?? "selected location"}, slider`}
              className="time-slider"
            />
          </div>

          <div className="relative mx-[9px] mt-2 h-3.5">
            {TICKS.map((tick) => (
              <span
                key={tick.label}
                className="absolute top-0 -translate-x-1/2 text-[10px] leading-[14px] text-blue-200/70"
                style={{ left: `${(tick.minutes / SLIDER_MAX) * 100}%` }}
              >
                {tick.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="relative z-10 -my-1.5 flex shrink-0 justify-center">
        <div className="flex h-[30px] w-[30px] items-center justify-center rounded-full border border-white/20 bg-[#121936] text-blue-300 shadow">
          <ArrowRight className="h-3.5 w-3.5 rotate-90" />
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col rounded-2xl border border-white/10 bg-[#0b1022] py-2.5 pr-1.5 pl-2.5 shadow-inner">
        <div className="shrink-0 text-[11px] leading-4 font-medium tracking-wider text-blue-200/60 uppercase">
          It's
        </div>

        <div className="custom-scrollbar mt-1.5 flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto pr-1">
          {results.map((result, i) =>
            result ? (
              <div
                key={i}
                className="flex h-9 shrink-0 items-center justify-between rounded-[10px] border border-white/10 bg-[#060812] px-3"
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-flags text-lg">{result.countryFlag}</span>

                  <div>
                    <div className="text-[13px] leading-[17px] font-medium text-white/90">
                      {result.name}
                    </div>

                    <div className="text-[11px] leading-[14px] text-blue-200/70">{result.date}</div>
                  </div>
                </div>

                <div className="text-right font-mono">
                  <span className="text-lg font-light text-white/90">{result.time}</span>

                  {result.dayPeriod && (
                    <span className="ml-1 text-[11px] text-blue-100/80">{result.dayPeriod}</span>
                  )}
                </div>
              </div>
            ) : null,
          )}
        </div>
      </div>
    </div>
  );
};

export default TimeConverter;
