import { useNavigate } from "react-router";
import { ChevronRight } from "lucide-react";
import { Drawer } from "../../../components/Drawer";
import { useGuideRequest } from "../../../app/navigation";
import { useAppStore } from "../../../store/appStore";
import { useTourStore } from "../tour/tourStore";
import { GUIDE_MENU_ROWS, GUIDE_MENU_TITLE } from "./GuideMenu.constants";
import styles from "./GuideMenu.module.css";

export function GuideMenu() {
  const open = useGuideRequest((s) => s.requestedAt !== null);
  const clear = useGuideRequest((s) => s.clear);
  const navigate = useNavigate();
  const startTour = () => {
    clear();
    useTourStore.getState().start();
  };
  const showChecklist = () => {
    clear();
    useAppStore.getState().showChecklist();
    navigate("/");
  };
  const rows = [
    { ...GUIDE_MENU_ROWS.tour, run: startTour },
    { ...GUIDE_MENU_ROWS.checklist, run: showChecklist },
  ];
  return (
    <Drawer open={open} title={GUIDE_MENU_TITLE} onClose={clear}>
      <ul className={styles.list}>
        {rows.map(({ title, detail, run }) => (
          <li key={title}>
            <button type="button" className={styles.row} onClick={run}>
              <span className={styles.text}>
                <span className={styles.title}>{title}</span>
                <span className={styles.detail}>{detail}</span>
              </span>
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </Drawer>
  );
}
