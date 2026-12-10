import { ScreenHeader } from "../../../components/ScreenHeader";
import { NotificationsCard } from "../NotificationsCard";

export function NotificationsScreen() {
  return (
    <>
      <ScreenHeader eyebrow="Données" title="Notifications" />
      <NotificationsCard />
    </>
  );
}
