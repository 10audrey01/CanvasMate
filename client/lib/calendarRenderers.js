import { Popover } from "antd";
import { CalendarClock } from "lucide-react";
import Badge from "@/components/ui/task/Badge";
import PriorityBadge from "@/components/ui/task/PriorityBadge";
import CanvasLogo from "@/components/ui/CanvasLogo";
import { getDateAsString, isMoreThanOneDay } from "@/lib/dateUtils";

// Function to define the content of the popover (tooltip) for each event
export const popoverContent = (eventInfo) => {
  return (
    <div className="flex flex-col">
      <div className="flex items-center">
        <div className="flex flex-col max-w-sm">
          <div className="text-wrap text-xs w-full">
            {eventInfo.extendedProps.description}
          </div>
          <div className="flex gap-2 flex-wrap mt-1">
            {eventInfo.start && (
              <Badge
                icon={
                  <CalendarClock className="inline my-0.5 mr-2" size={16} />
                }
                // Option 1: If the event is scheduled for longer than 24 hours, display both days in the range (e.g 19 Mon 05:00 - 21 Wed 07:00)
                // Option 2: If the event is scheduled but not longer than 24 hours, display the day and the hour range (e.g 19 Mon, 05:00 - 07:00)
                // Option 3: If the event is not scheduled, display the start time (e.g 19 Mon, 05:00)
                value={
                  eventInfo.extendedProps.isScheduledTime
                    ? isMoreThanOneDay(eventInfo.end, eventInfo.start)
                      ? `${getDateAsString(
                          eventInfo.start,
                          false
                        )} ${getDateAsString(
                          eventInfo.start,
                          true
                        )} - ${getDateAsString(
                          eventInfo.end,
                          false
                        )} ${getDateAsString(eventInfo.end, true)}` // Option 1
                      : `${getDateAsString(
                          eventInfo.start,
                          false
                        )}, ${getDateAsString(
                          eventInfo.start,
                          true
                        )} - ${getDateAsString(eventInfo.end, true)}` // Option 2
                    : `${getDateAsString(
                        eventInfo.start,
                        false
                      )}, ${getDateAsString(eventInfo.start, true)}` // Option 3
                }
              />
            )}
            <PriorityBadge priority={eventInfo.extendedProps.priority} />
          </div>
        </div>
      </div>
    </div>
  );
};

// Function to define the custom rendering of events on the calendar
export const eventWithPopover = (eventInfo) => {
  const { event } = eventInfo;
  const popOverTitle = (
    <div className="flex gap-8 justify-between items-center border-b pb-1">
      <div className="flex gap-1">
        {event.extendedProps.isCanvasTask && <CanvasLogo className="h-5" />}
        <h3 className="text-sm font-bold">{event.title}</h3>
      </div>
      <h3 className="text-sm italic font-light">{`From List: ${event.extendedProps.listName}`}</h3>
    </div>
  );

  return (
    <Popover
      title={popOverTitle}
      content={popoverContent(event)}
      trigger="click"
    >
      <div style={{ display: "flex", alignItems: "center", width: "100%" }}>
        <div
          style={{
            backgroundColor:
              event.backgroundColor || event.borderColor || "#3788d8",
            width: 10,
            height: 10,
            borderRadius: "50%",
            marginRight: 5,
            flexShrink: 0,
            flexGrow: 0,
          }}
        />
        <div className="fc-event-title">
          {
            // Option 1: If the event is scheduled (for under and over 24 hours), display start time, end time and the title (e.g 11:00 - 14:00 Shopping - Scheduled Time)
            // Option 2: If the event is not scheduled, display the start time (due date) and the title (e.g 11.59 A1)
            event.extendedProps.isScheduledTime
              ? `${getDateAsString(event.start, true)} - ${getDateAsString(
                  event.end,
                  true
                )} ${event.title}`
              : `${getDateAsString(event.start, true)} ${event.title}`
          }
        </div>
      </div>
    </Popover>
  );
};
