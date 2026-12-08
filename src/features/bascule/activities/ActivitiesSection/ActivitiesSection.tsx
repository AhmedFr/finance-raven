import { Briefcase } from "lucide-react";
import { Button } from "../../../../components/Button";
import { Card } from "../../../../components/Card";
import { Drawer } from "../../../../components/Drawer";
import { natureOfActivityType, procedureHint } from "../../../../domain/activities/activities";
import { yearOf } from "../../../../domain/dates/dates";
import { useAppStore } from "../../../../store/appStore";
import { useBasculeModel } from "../../useBasculeModel";
import { activityCapText, hasMixedCaps, mixedActivityNote, sourceNamesOf } from "../activityDisplay";
import { ActivityForm } from "../ActivityForm";
import { ActivityRow } from "../ActivityRow";
import { ACTIVITIES_FR as T } from "./ActivitiesSection.constants";
import { useActivitySheet } from "./useActivitySheet";
import styles from "./ActivitiesSection.module.css";

export function ActivitiesSection() {
  const model = useBasculeModel();
  const addActivity = useAppStore((s) => s.addActivity);
  const updateActivity = useAppStore((s) => s.updateActivity);
  const removeActivity = useAppStore((s) => s.removeActivity);
  const sheet = useActivitySheet();
  const { activities } = model.bascule;
  const year = yearOf(model.today);
  const { state } = sheet;
  const editing = state.mode === "edit" ? activities.find((a) => a.id === state.id) ?? null : null;

  return (
    <Card icon={Briefcase} title={T.title}>
      <p className={styles.lede}>{T.lede}</p>
      {hasMixedCaps(activities) && <p className={styles.note}>{mixedActivityNote(year, model.profile)}</p>}
      {activities.length === 0 && <p className={styles.empty}>{T.empty}</p>}
      {activities.length > 0 && (
        <ul className={styles.list} aria-label={T.listLabel}>
          {activities.map((a) => (
            <ActivityRow
              key={a.id}
              activity={a}
              sourceNames={sourceNamesOf(a, model.sources)}
              capText={activityCapText(a.nature, year, model.profile)}
              hint={procedureHint(a)}
              confirmingDelete={sheet.confirmingId === a.id}
              onEdit={() => sheet.openEdit(a.id)}
              onCancelDelete={sheet.cancelDelete}
              onDelete={() => sheet.requestDelete(a.id, () => removeActivity(a.id))}
            />
          ))}
        </ul>
      )}
      <Button className={styles.add} onClick={sheet.openNew}>{T.add}</Button>
      <Drawer open={sheet.state.mode !== "closed"} title={T.drawerTitle} onClose={sheet.close}>
        {sheet.state.mode !== "closed" && (
          <ActivityForm
            key={editing?.id ?? "new"}
            initial={editing}
            sources={model.sources}
            defaultNature={natureOfActivityType(model.profile.activity)}
            onCancel={sheet.close}
            onSubmit={(input) => {
              if (editing) updateActivity(editing.id, input);
              else addActivity(input);
              sheet.close();
            }}
          />
        )}
      </Drawer>
    </Card>
  );
}
