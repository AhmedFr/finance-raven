import { ScreenHeader } from "../../../components/ScreenHeader";
import { PageIntro } from "../../guide/PageIntro";
import { NotificationsCard } from "../NotificationsCard";

export function NotificationsScreen() {
  return (
    <>
      <ScreenHeader eyebrow="Données" title="Notifications" intro={<PageIntro id="notifications" />} />
      <NotificationsCard />
    </>
  );
}
