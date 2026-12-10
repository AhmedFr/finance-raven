import { createNotificationsApi } from "../../../instance/api/notificationsApi";
import { createRequester } from "../../../instance/api/request";

export const notificationsApi = createNotificationsApi(createRequester((input, init) => fetch(input, init)));
