import type { KeyDate } from "../../../../domain/exit/exit.types";

export interface KeyDatesCardProps {
  keyDates: KeyDate[];
  meetingDate: string | null;
  onMeetingDateChange: (date: string | null) => void;
}
